const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const { once } = require('node:events');
const os = require('node:os');
const path = require('node:path');
const { test } = require('node:test');
const { createDemoServer } = require('./index');
const seed = require('./db.json');

test('validates sessions and ownership, and sorts legacy article dates', async (t) => {
    const directory = await fs.mkdtemp(
        path.join(os.tmpdir(), 'atlas-api-test-'),
    );
    const db = path.join(directory, 'db.json');
    const changedDates = seed.articles.map((article) => ({
        ...article,
        createdAt:
            { 1: '31.01.2025', 2: '01.02.2025' }[article.id] ||
            article.createdAt,
    }));
    await fs.writeFile(db, JSON.stringify({ ...seed, articles: changedDates }));
    const server = createDemoServer(db).listen(0, '127.0.0.1');
    t.after(async () => {
        await new Promise((resolve) => server.close(resolve));
        await fs.rm(db);
        await fs.rmdir(directory);
    });
    await once(server, 'listening');
    const origin = 'http://127.0.0.1:' + server.address().port;
    const request = (route, { token, method = 'GET', body } = {}) =>
        fetch(origin + route, {
            method,
            headers: {
                ...(body ? { 'Content-Type': 'application/json' } : {}),
                ...(token ? { Authorization: 'Bearer ' + token } : {}),
            },
            body: body && JSON.stringify(body),
        });

    assert.equal((await request('/articles')).status, 401);
    const login = await request('/login', {
        method: 'POST',
        body: { username: 'user', password: '123' },
    });
    assert.equal(login.status, 200);
    const { user, token } = await login.json();
    assert.equal(user.id, '2');
    assert.equal(user.password, undefined);

    const list = await request(
        '/articles?id=1&id=2&_sort=createdAt&_order=asc&_expand=user',
        { token },
    );
    const results = await list.json();
    assert.deepEqual(
        results.map((article) => article.id),
        ['1', '2'],
    );
    assert.equal(results[0].user.password, undefined);
    assert.equal(
        (await request('/articles/1', { token, method: 'PATCH' })).status,
        403,
    );
    assert.equal((await request('/users/1', { token })).status, 403);

    const { title, subtitle, img, type, blocks } = results[0];
    const draft = { title, subtitle, img, type, blocks };
    const submission = await request('/articles', {
        token,
        method: 'POST',
        body: draft,
    });
    assert.equal(submission.status, 201);
    const article = await submission.json();
    assert.equal(article.userId, user.id);
    const edited = await request('/articles/' + article.id, {
        token,
        method: 'PATCH',
        body: { ...draft, title: 'Updated article' },
    });
    assert.equal(edited.status, 200);
    assert.equal((await edited.json()).title, 'Updated article');

    const comment = await request('/comments', {
        token,
        method: 'POST',
        body: { articleId: article.id, text: ' A test comment ' },
    });
    assert.equal(comment.status, 201);
    const savedComment = await comment.json();
    assert.equal(savedComment.userId, user.id);
    assert.equal(savedComment.text, 'A test comment');

    assert.equal(
        (await request('/logout', { token, method: 'POST' })).status,
        204,
    );
    assert.equal((await request('/articles', { token })).status, 401);
});
