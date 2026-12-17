const path = require('node:path');
const { stat } = require('node:fs/promises');
const { createReadStream } = require('node:fs');
const { Readable } = require('node:stream');
const { app, BrowserWindow, Menu, protocol, session } = require('electron');

const entry = 'avegee://game/index.html';
const gameRoot = path.join(__dirname, 'game');
const mime = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.ttf': 'font/ttf',
  '.woff2': 'font/woff2',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.avif': 'image/avif',
  '.gif': 'image/gif',
  '.mp3': 'audio/mpeg',
  '.ogg': 'audio/ogg',
  '.wav': 'audio/wav',
  '.m4a': 'audio/mp4',
  '.mp4': 'video/mp4',
  '.webm': 'video/webm',
};
const policy = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' blob: data:",
  "media-src 'self' blob: data:",
  "font-src 'self'",
  "worker-src 'self' blob:",
  "object-src 'none'",
  "frame-src 'none'",
  "frame-ancestors 'none'",
  "base-uri 'none'",
  "form-action 'none'",
].join('; ');

protocol.registerSchemesAsPrivileged([{
  scheme: 'avegee',
  privileges: { standard: true, secure: true, supportFetchAPI: true, corsEnabled: true, stream: true },
}]);

function resolveAsset(address) {
  const url = new URL(address);
  if (url.protocol !== 'avegee:' || url.host !== 'game' || url.username || url.password) return null;
  const segments = decodeURIComponent(url.pathname).split('/').filter(Boolean);
  if (segments.some(segment => segment === '..' || segment === '.' || /[\\:\0]/.test(segment))) return null;
  return path.join(gameRoot, ...(segments.length ? segments : ['index.html']));
}

function mediaRange(value, size) {
  const match = /^bytes=(\d*)-(\d*)$/.exec(value);
  if (!match || !size || (!match[1] && !match[2])) return null;
  const start = match[1] ? Number(match[1]) : Math.max(0, size - Number(match[2]));
  const end = match[1] && match[2] ? Math.min(size - 1, Number(match[2])) : size - 1;
  return Number.isSafeInteger(start) && Number.isSafeInteger(end) && start <= end ? { start, end } : null;
}

async function serve(request) {
  if (request.method !== 'GET' && request.method !== 'HEAD') return new Response(null, { status: 405 });
  let filename;
  try { filename = resolveAsset(request.url); }
  catch { return new Response(null, { status: 400 }); }
  if (!filename) return new Response(null, { status: 404 });

  const file = await stat(filename).catch(() => null);
  if (!file?.isFile()) return new Response(null, { status: 404 });
  const headers = {
    'Content-Type': mime[path.extname(filename).toLowerCase()] || 'application/octet-stream',
    'Accept-Ranges': 'bytes',
    'Content-Security-Policy': policy,
    'X-Content-Type-Options': 'nosniff',
  };
  const requestedRange = request.headers.get('range');
  const range = requestedRange && mediaRange(requestedRange, file.size);
  if (requestedRange && !range) {
    return new Response(null, { status: 416, headers: { ...headers, 'Content-Range': `bytes */${file.size}` } });
  }
  headers['Content-Length'] = String(range ? range.end - range.start + 1 : file.size);
  if (range) headers['Content-Range'] = `bytes ${range.start}-${range.end}/${file.size}`;
  const body = request.method === 'HEAD' ? null : Readable.toWeb(createReadStream(filename, range || undefined));
  return new Response(body, { status: range ? 206 : 200, headers });
}

let window;
function createWindow() {
  window = new BrowserWindow({
    title: 'AVEGEE Demo',
    width: 1440, height: 900, minWidth: 800, minHeight: 540,
    autoHideMenuBar: true,
    backgroundColor: '#17101c',
    webPreferences: { contextIsolation: true, sandbox: true, nodeIntegration: false },
  });
  window.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
  window.webContents.on('will-navigate', (event, url) => {
    if (url !== entry) event.preventDefault();
  });
  window.on('closed', () => { window = null; });
  window.loadURL(entry).catch(error => {
    console.error('Could not open AVEGEE:', error);
    app.exit(1);
  });
}

if (!app.requestSingleInstanceLock()) {
  app.quit();
} else {
  app.on('second-instance', () => {
    if (window?.isMinimized()) window.restore();
    window?.focus();
  });
  app.whenReady().then(() => {
    const current = session.defaultSession;
    current.webRequest.onBeforeRequest({ urls: ['http://*/*', 'https://*/*', 'ws://*/*', 'wss://*/*'] },
      (_details, complete) => complete({ cancel: true }));
    current.setPermissionRequestHandler((_contents, _permission, complete) => complete(false));
    current.setPermissionCheckHandler(() => false);
    protocol.handle('avegee', serve);
    Menu.setApplicationMenu(null);
    createWindow();
    app.on('activate', () => { if (!window) createWindow(); });
  });
  app.on('window-all-closed', () => app.quit());
}
