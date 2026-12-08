require('ts-node/register/transpile-only');

const { spawn } = require('node:child_process');
const { once } = require('node:events');
const fs = require('node:fs/promises');
const os = require('node:os');
const path = require('node:path');
const webpack = require('webpack');
const WebpackDevServer = require('webpack-dev-server');
const { createDemoServer } = require('../json-server');

async function run() {
    const directory = await fs.mkdtemp(
        path.join(os.tmpdir(), 'atlas-journal-e2e-'),
    );
    const db = path.join(directory, 'db.json');
    let api;
    let frontend;
    try {
        await fs.copyFile(path.resolve('json-server/db.json'), db);
        api = createDemoServer(db).listen(0, '127.0.0.1');
        await once(api, 'listening');
        const apiUrl = 'http://127.0.0.1:' + api.address().port;
        const { devServer, ...config } = require('../webpack.config').default({
            mode: 'development',
            apiUrl,
        });
        config.plugins = config.plugins.filter(
            (plugin) => plugin.constructor.name !== 'BundleAnalyzerPlugin',
        );
        const compiler = webpack(config);
        frontend = new WebpackDevServer(
            { ...devServer, host: '127.0.0.1', port: 0, open: false },
            compiler,
        );
        await frontend.start();
        const baseUrl = 'http://127.0.0.1:' + frontend.server.address().port;
        const response = await fetch(baseUrl, {
            signal: AbortSignal.timeout(60000),
        });
        if (!response.ok)
            throw new Error(
                'The test frontend returned HTTP ' + response.status,
            );
        await response.arrayBuffer();

        const env = { ...process.env };
        delete env.ELECTRON_RUN_AS_NODE;
        const interactive = process.argv[2] === 'open';
        const args = [
            path.resolve('node_modules/cypress/bin/cypress'),
            ...(interactive ? ['open', '--e2e', '--detached', 'false'] : ['run']),
            '--config',
            'baseUrl=' + baseUrl + ',video=false,screenshotOnRunFailure=false',
            '--env',
            'apiUrl=' + apiUrl,
        ];
        const cypress = spawn(process.execPath, args, {
            stdio: 'inherit',
            env,
            windowsHide: !interactive,
        });
        const [code] = await once(cypress, 'exit');
        return code ?? 1;
    } finally {
        if (frontend) await frontend.stop();
        if (api) await new Promise((resolve) => api.close(resolve));
        await fs.rm(db, { force: true });
        await fs.rmdir(directory);
    }
}

run()
    .then((code) => {
        process.exitCode = code;
    })
    .catch((error) => {
        console.error(error);
        process.exitCode = 1;
    });
