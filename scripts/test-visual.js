const { spawn } = require('node:child_process');
const { once } = require('node:events');
const { existsSync } = require('node:fs');
const fs = require('node:fs/promises');
const os = require('node:os');
const path = require('node:path');
const { createStaticServer } = require('@loki/core');

function useTemporaryChromeProfile(profile) {
    const target = path.dirname(require.resolve('@loki/target-chrome-app'));
    const launcherPath = require.resolve('chrome-launcher', {
        paths: [target],
    });
    const launcher = require(launcherPath);
    const cdp = require(require.resolve('chrome-remote-interface', {
        paths: [target],
    }));

    require.cache[launcherPath].exports = {
        ...launcher,
        async launch(options) {
            const chrome = await launcher.launch({
                ...options,
                userDataDir: profile,
            });
            return {
                ...chrome,
                async kill() {
                    try {
                        const endpoint = {
                            host: '127.0.0.1',
                            port: chrome.port,
                        };
                        const { webSocketDebuggerUrl } = await cdp.Version(
                            endpoint,
                        );
                        const browser = await cdp({
                            ...endpoint,
                            target: webSocketDebuggerUrl,
                        });
                        try {
                            await Promise.race([
                                browser.Browser.close().catch(() => undefined),
                                new Promise((resolve) =>
                                    setTimeout(resolve, 750),
                                ),
                            ]);
                        } finally {
                            await browser.close().catch(() => undefined);
                        }
                    } catch {
                        await chrome.kill();
                    }
                },
            };
        },
    };
}

async function run() {
    const options = process.argv.slice(2);
    const servesBuild = !options.includes('--reactUri');
    const directory = path.resolve('storybook-static');
    if (servesBuild && !existsSync(path.join(directory, 'iframe.html'))) {
        throw new Error(
            'Build Storybook with npm run storybook:build before running this check.',
        );
    }
    const server = servesBuild ? createStaticServer(directory) : undefined;
    const tempRoot = await fs.realpath(os.tmpdir());
    const profile =
        process.platform === 'win32'
            ? await fs.mkdtemp(path.join(tempRoot, 'atlas-loki-'))
            : undefined;
    try {
        if (server) {
            server.listen(0, '127.0.0.1');
            await once(server, 'listening');
            options.push('--reactUri', 'http://127.0.0.1:' + server.address().port);
        }
        const args = [
            '--dns-result-order=ipv4first',
            ...(profile ? ['--require', __filename] : []),
            path.resolve('node_modules/loki/bin/loki'),
            ...options,
        ];
        const renderer = spawn(process.execPath, args, {
            stdio: 'inherit',
            env: {
                ...process.env,
                ...(profile ? { ATLAS_VISUAL_PROFILE: profile } : {}),
            },
            windowsHide: true,
        });
        const [code] = await once(renderer, 'exit');
        return code ?? 1;
    } finally {
        server?.close();
        if (profile) {
            const resolved = await fs.realpath(profile);
            if (resolved !== profile || path.dirname(resolved) !== tempRoot) {
                throw new Error(
                    'The temporary Chrome profile moved unexpectedly.',
                );
            }
            await fs.rm(resolved, {
                recursive: true,
                force: true,
                maxRetries: 10,
                retryDelay: 200,
            });
        }
    }
}

if (require.main === module) {
    run()
        .then((code) => {
            process.exitCode = code;
        })
        .catch((error) => {
            console.error(error);
            process.exitCode = 1;
        });
} else if (process.env.ATLAS_VISUAL_PROFILE) {
    useTemporaryChromeProfile(process.env.ATLAS_VISUAL_PROFILE);
}
