const jsonServer = require('json-server');
const { randomBytes, randomUUID } = require('node:crypto');
const path = require('node:path');

const sessionDuration = 8 * 60 * 60 * 1000;
const articleTypes = ['IT', 'SCIENCE', 'ECONOMICS'];

function normalizeDate(value) {
    const parts =
        typeof value === 'string' && /^(\d{2})\.(\d{2})\.(\d{4})$/.exec(value);
    return parts ? [parts[3], parts[2], parts[1]].join('-') : value;
}

function readArticle(body) {
    const { title, subtitle, img, type, blocks } = body || {};
    const validBlock = (block) => {
        if (typeof block?.id !== 'string') return false;
        switch (block.type) {
            case 'TEXT':
                return (
                    (block.title === undefined ||
                        typeof block.title === 'string') &&
                    Array.isArray(block.paragraphs) &&
                    block.paragraphs.length > 0 &&
                    block.paragraphs.every(
                        (paragraph) =>
                            typeof paragraph === 'string' && paragraph.trim(),
                    )
                );
            case 'CODE':
                return (
                    typeof block.code === 'string' && Boolean(block.code.trim())
                );
            case 'IMAGE':
                return (
                    typeof block.src === 'string' &&
                    Boolean(block.src.trim()) &&
                    typeof block.title === 'string'
                );
            default:
                return false;
        }
    };
    if (
        typeof title !== 'string' ||
        !title.trim() ||
        typeof subtitle !== 'string' ||
        typeof img !== 'string' ||
        !Array.isArray(type) ||
        !type.length ||
        !type.every((value) => articleTypes.includes(value)) ||
        !Array.isArray(blocks) ||
        !blocks.length ||
        !blocks.every(validBlock) ||
        new Set(blocks.map((block) => block.id)).size !== blocks.length
    ) {
        return null;
    }
    const cleanBlocks = blocks.map(
        ({ id, type, title, paragraphs, src, code }) => {
            switch (type) {
                case 'TEXT':
                    return { id, type, title, paragraphs };
                case 'IMAGE':
                    return { id, type, src, title };
                default:
                    return { id, type, code };
            }
        },
    );
    return {
        title: title.trim(),
        subtitle: subtitle.trim(),
        img: img.trim(),
        type,
        blocks: cleanBlocks,
    };
}

function publicUser({ id, username, roles, features, avatar, jsonSettings }) {
    return { id, username, roles, features, avatar, jsonSettings };
}

function createDemoServer(dbFile = path.join(__dirname, 'db.json')) {
    const server = jsonServer.create();
    const router = jsonServer.router(dbFile);
    const db = router.db;
    const sessions = new Map();

    db.get('articles')
        .forEach((article) => {
            article.createdAt = normalizeDate(article.createdAt);
        })
        .value();

    server.use(jsonServer.defaults({ logger: false }));
    server.use(jsonServer.bodyParser);
    server.get('/health', (req, res) => res.json({ ok: true }));

    server.post('/login', (req, res) => {
        res.set('Cache-Control', 'no-store');
        const { username, password } = req.body || {};
        const user =
            typeof username === 'string' &&
            typeof password === 'string' &&
            db.get('users').find({ username, password }).value();

        if (!user) return res.status(403).json({ message: 'User not found' });

        const now = Date.now();
        for (const [key, session] of sessions) {
            if (session.expiresAt <= now) sessions.delete(key);
        }
        const token = randomBytes(32).toString('hex');
        sessions.set(token, {
            userId: user.id,
            expiresAt: now + sessionDuration,
        });
        return res.json({ user: publicUser(user), token });
    });

    server.use((req, res, next) => {
        res.set('Cache-Control', 'no-store');
        const [, token] =
            /^Bearer ([a-f0-9]{64})$/i.exec(req.get('Authorization') || '') ||
            [];
        const session = sessions.get(token);
        if (!session || session.expiresAt <= Date.now()) {
            sessions.delete(token);
            return res
                .status(401)
                .json({ message: 'Session expired or missing' });
        }
        const user = db.get('users').find({ id: session.userId }).value();
        if (!user)
            return res
                .status(401)
                .json({ message: 'Session expired or missing' });
        req.viewer = user;
        req.sessionToken = token;
        return next();
    });

    server.post('/logout', (req, res) => {
        sessions.delete(req.sessionToken);
        res.sendStatus(204);
    });

    function ownAccount(req, res, next) {
        if (req.viewer.id !== req.params.id) return res.sendStatus(403);
        return next();
    }

    server.get('/users/:id', ownAccount, (req, res) =>
        res.json(publicUser(req.viewer)),
    );

    server.patch('/users/:id', ownAccount, (req, res) => {
        const { jsonSettings, features } = req.body || {};
        const updates = {};
        if (jsonSettings && typeof jsonSettings === 'object') {
            const { theme, isArticlesPageWasOpened } = jsonSettings;
            const settings = { ...req.viewer.jsonSettings };
            if (
                [
                    'app_light_theme',
                    'app_dark_theme',
                    'app_orange_theme',
                ].includes(theme)
            ) {
                settings.theme = theme;
            }
            if (typeof isArticlesPageWasOpened === 'boolean') {
                settings.isArticlesPageWasOpened = isArticlesPageWasOpened;
            }
            updates.jsonSettings = settings;
        }
        if (typeof features?.isAppRedesigned === 'boolean') {
            updates.features = {
                ...req.viewer.features,
                isAppRedesigned: features.isAppRedesigned,
            };
        }
        db.get('users').find({ id: req.viewer.id }).assign(updates).write();
        res.json(publicUser(req.viewer));
    });

    server.put('/profile/:id', ownAccount, (req, res) => {
        const profile = db.get('profile').find({ id: req.params.id });
        if (!profile.value()) return res.sendStatus(404);
        const {
            first,
            lastname,
            age,
            city,
            username,
            avatar,
            currency,
            country,
        } = req.body || {};
        if (
            typeof first !== 'string' ||
            !first.trim() ||
            typeof lastname !== 'string' ||
            !lastname.trim() ||
            !Number.isInteger(age) ||
            age < 1 ||
            ![city, username, avatar, currency, country].every(
                (value) => typeof value === 'string',
            )
        ) {
            return res.status(400).json({ message: 'Invalid profile data' });
        }
        return res.json(
            profile
                .assign({
                    first,
                    lastname,
                    age,
                    city,
                    username,
                    avatar,
                    currency,
                    country,
                })
                .write(),
        );
    });

    server.post('/articles', (req, res) => {
        const contents = readArticle(req.body);
        if (!contents)
            return res.status(400).json({ message: 'Invalid article data' });
        const article = {
            ...contents,
            id: randomUUID(),
            views: 0,
            createdAt: new Date().toISOString().slice(0, 10),
            userId: req.viewer.id,
        };
        db.get('articles').push(article).write();
        return res.status(201).json(article);
    });

    function ownArticle(req, res, next) {
        const article = db.get('articles').find({ id: req.params.id });
        if (!article.value()) return res.sendStatus(404);
        if (article.value().userId !== req.viewer.id)
            return res.sendStatus(403);
        req.article = article;
        return next();
    }

    server.patch('/articles/:id', ownArticle, (req, res) => {
        const contents = readArticle(req.body);
        if (!contents)
            return res.status(400).json({ message: 'Invalid article data' });
        return res.json(req.article.assign(contents).write());
    });

    server.delete('/articles/:id', ownArticle, (req, res) => {
        const articleId = req.params.id;
        db.get('articles').remove({ id: articleId }).value();
        db.get('comments').remove({ articleId }).value();
        db.get('article-ratings').remove({ articleId }).value();
        db.write();
        res.sendStatus(204);
    });

    server.post('/comments', (req, res) => {
        const { articleId, text } = req.body || {};
        if (
            typeof text !== 'string' ||
            !text.trim() ||
            !db.get('articles').find({ id: articleId }).value()
        ) {
            return res.status(400).json({ message: 'Invalid comment' });
        }
        const comment = {
            id: randomUUID(),
            articleId,
            userId: req.viewer.id,
            text: text.trim(),
        };
        db.get('comments').push(comment).write();
        return res.status(201).json(comment);
    });

    server.post('/article-ratings', (req, res) => {
        const { articleId, rate, feedback } = req.body || {};
        if (
            !Number.isInteger(rate) ||
            rate < 1 ||
            rate > 5 ||
            (feedback !== undefined && typeof feedback !== 'string') ||
            !db.get('articles').find({ id: articleId }).value()
        ) {
            return res.status(400).json({ message: 'Invalid rating' });
        }
        const ratings = db.get('article-ratings');
        const key = { userId: req.viewer.id, articleId };
        const existing = ratings.find(key);
        if (existing.value())
            return res.json(existing.assign({ rate, feedback }).write());
        const rating = { id: randomUUID(), ...key, rate, feedback };
        ratings.push(rating).write();
        return res.status(201).json(rating);
    });

    server.get('/notifications', (req, res) => {
        res.json(
            db.get('notifications').filter({ userId: req.viewer.id }).value(),
        );
    });

    server.get('/article-ratings', (req, res) => {
        const ratings = db
            .get('article-ratings')
            .filter({ userId: req.viewer.id });
        res.json(
            req.query.articleId
                ? ratings.filter({ articleId: req.query.articleId }).value()
                : ratings.value(),
        );
    });

    router.render = (req, res) => {
        const serialized = JSON.stringify(res.locals.data, (key, value) =>
            key === 'password' ? undefined : value,
        );
        res.type('json').send(serialized);
    };

    server.use((req, res, next) => {
        const method = req.method;
        if (
            (method === 'GET' || method === 'HEAD') &&
            /^\/(?:articles(?:\/[^/]+)?|comments|profile\/[^/]+)\/?$/.test(
                req.path,
            )
        ) {
            return router(req, res, next);
        }
        return res.sendStatus(404);
    });
    return server;
}

if (require.main === module) {
    const port = Number(process.env.ATLAS_API_PORT || 8000);
    createDemoServer(process.env.ATLAS_DB_FILE).listen(
        port,
        '127.0.0.1',
        () => {
            console.log('Demo API listening on http://127.0.0.1:' + port);
        },
    );
}

module.exports = { createDemoServer };
