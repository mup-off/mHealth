const http = require('http');

const url = 'http://localhost:5000/api/health';

function waitFor(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
}

async function run() {
    for (let i = 0; i < 20; i++) {
        try {
            const res = await fetch(url, { timeout: 2000 });
            if (res.ok) {
                const json = await res.json();
                if (json && (json.status === 'ok' || json.status === 'degraded')) {
                    console.log('Smoke test: API reachable', json);
                    process.exit(0);
                }
            }
        } catch (err) {
            // ignore and retry
        }
        await waitFor(1000);
    }
    console.error('Smoke test failed: API did not respond');
    process.exit(1);
}

run();
