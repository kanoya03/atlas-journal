const jsonServer = require('json-server');
const path = require('path');

const server = jsonServer.create();
const router = jsonServer.router(path.resolve(__dirname, 'db.json'));

server.use(jsonServer.defaults({}));
server.use(jsonServer.bodyParser);

server.post('/login', (req, res) => {
    const { username, password } = req.body ?? {};
    const user = router.db.get('users').find({ username, password }).value();

    if (!user) {
        return res.status(403).json({ message: 'User not found' });
    }

    return res.json({
        id: user.id,
        username: user.username,
        roles: user.roles,
        features: user.features,
        avatar: user.avatar,
        jsonSettings: user.jsonSettings,
    });
});

server.use((req, res, next) => {
    if (!req.headers.authorization) {
        return res.status(403).json({ message: 'AUTH ERROR' });
    }

    return next();
});

server.use(router);

const port = 8000;

server.listen(port, '127.0.0.1', () => {
    console.log(`Demo API listening on http://localhost:${port}`);
});
