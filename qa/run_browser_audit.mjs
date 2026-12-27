import { spawn } from 'node:child_process';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const DASH_DIR = path.join(ROOT, 'dashboard');
const OUT_DIR = path.join(ROOT, 'qa');

// Simple static file server
const MIME = { '.html': 'text/html', '.css': 'text/css', '.js': 'application/javascript', '.json': 'application/json', '.svg': 'image/svg+xml' };
const server = http.createServer((req, res) => {
  const urlPath = (req.url || '/').split('?')[0];
  const rel = urlPath === '/' ? 'index.html' : urlPath.replace(/^\/+/, '');
  const full = path.join(DASH_DIR, rel);
  if (fs.existsSync(full) && fs.statSync(full).isFile()) {
    res.writeHead(200, { 'Content-Type': MIME[path.extname(full)] || 'application/octet-stream' });
    fs.createReadStream(full).pipe(res);
  } else {
    res.writeHead(404); res.end('Not found');
  }
});

await new Promise(r => server.listen(0, '127.0.0.1', r));
const port = server.address().port;
const httpUrl = `http://127.0.0.1:${port}/index.html`;
const fileUrl = `file://${DASH_DIR}/index.html`;

// Launch headless chrome with CDP
const cdpPort = 9222 + Math.floor(Math.random() * 500);
const chrome = spawn('/usr/bin/google-chrome', [
  '--headless=new',
  '--no-sandbox',
  '--disable-gpu',
  '--disable-dev-shm-usage',
  `--remote-debugging-port=${cdpPort}`,
  '--window-size=1280,800',
  'about:blank'
], { stdio: ['ignore', 'pipe', 'pipe'] });

async function waitForCdp() {
  for (let i = 0; i < 40; i++) {
    try {
      const r = await fetch(`http://127.0.0.1:${cdpPort}/json/list`);
      if (r.ok) {
        const list = await r.json();
        const page = list.find(t => t.type === 'page');
        if (page?.webSocketDebuggerUrl) return page.webSocketDebuggerUrl;
      }
    } catch {}
    await new Promise(r => setTimeout(r, 150));
  }
  throw new Error('CDP failed to start');
}

const wsUrl = await waitForCdp();
const ws = new WebSocket(wsUrl);
await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });

let nextId = 1;
const pending = new Map();
const consoleErrors = [];
const pageErrors = [];

ws.onmessage = (ev) => {
  const msg = JSON.parse(ev.data);
  if (msg.id && pending.has(msg.id)) {
    const { res, rej } = pending.get(msg.id);
    pending.delete(msg.id);
    if (msg.error) rej(new Error(msg.error.message));
    else res(msg.result);
  } else if (msg.method === 'Runtime.consoleAPICalled' && msg.params.type === 'error') {
    consoleErrors.push(msg.params.args.map(a => a.value ?? a.description).join(' '));
  } else if (msg.method === 'Runtime.exceptionThrown') {
    pageErrors.push(msg.params.exceptionDetails?.exception?.description || msg.params.exceptionDetails?.text);
  }
};

function send(method, params = {}) {
  const id = nextId++;
  return new Promise((res, rej) => {
    pending.set(id, { res, rej });
    ws.send(JSON.stringify({ id, method, params }));
  });
}

async function evalJs(expression) {
  const r = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
  if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text);
  return r.result.value;
}

await send('Page.enable');
await send('Runtime.enable');

async function auditViewport(url, label, width, height, screenshotFile) {
  consoleErrors.length = 0;
  pageErrors.length = 0;
  await send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 2, mobile: width < 600 });
  await send('Page.navigate', { url });
  await new Promise(r => setTimeout(r, 1200));

  const report = await evalJs(`(() => {
    const docEl = document.documentElement;
    const bodyText = document.body.innerText || '';
    const svgs = Array.from(document.querySelectorAll('svg'));
    const badSvgs = svgs.filter(s => {
      const rect = s.getBoundingClientRect();
      const html = s.innerHTML;
      return rect.width === 0 || rect.height === 0 || /NaN/.test(html);
    }).length;
    const hasObjStr = bodyText.includes('[object Object]') || /\\bundefined\\b/.test(bodyText);
    const hasDisclaimer = /vulnerability|not.*prediction|not.*probability/i.test(bodyText);
    const hasTz = /\\b(EST|EDT|Toronto)\\b/i.test(bodyText);
    const hasAwaiting = /awaiting rubric/i.test(bodyText);
    const hasDeterministic = /deterministic/i.test(bodyText);
    const hasScores = bodyText.includes('65.7') && bodyText.includes('39.0') && bodyText.includes('16.1');
    const hasMeasureConf = /Measure(?:ment)? Confidence/i.test(bodyText);
    // Test clicking first score card or expandable control
    const firstKpi = document.querySelector('[data-score-card], .kpi-card, .score-card, details summary, button');
    if (firstKpi) firstKpi.click();
    return {
      innerWidth: window.innerWidth,
      scrollWidth: docEl.scrollWidth,
      overflowPx: docEl.scrollWidth - window.innerWidth,
      svgCount: svgs.length,
      badSvgs,
      hasObjStr,
      hasDisclaimer,
      hasTz,
      hasAwaiting,
      hasDeterministic,
      hasScores,
      hasMeasureConf,
      bodyLen: bodyText.length
    };
  })()`);

  if (screenshotFile) {
    const shot = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false });
    fs.writeFileSync(path.join(OUT_DIR, screenshotFile), Buffer.from(shot.data, 'base64'));
  }

  console.log(`\n=== VIEWPORT: ${label} (${width}x${height}) ===`);
  console.log(JSON.stringify({ ...report, consoleErrors: [...consoleErrors], pageErrors: [...pageErrors] }, null, 2));
}

try {
  await auditViewport(httpUrl, 'HTTP Desktop 1280x800', 1280, 800, 'desktop-1280.png');
  await auditViewport(httpUrl, 'HTTP Mobile 390x844', 390, 844, 'mobile-390.png');
  await auditViewport(httpUrl, 'HTTP Mobile 375x812', 375, 812, null);
  await auditViewport(fileUrl, 'FILE:// Desktop 1280x800', 1280, 800, null);
} finally {
  ws.close();
  chrome.kill('SIGTERM');
  server.close();
}
