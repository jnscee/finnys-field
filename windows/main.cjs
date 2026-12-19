const { app, BrowserWindow, nativeImage, shell, protocol, net, session, powerMonitor, screen } = require('electron');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const fs = require('node:fs');
const updater = require('./updater.cjs');
// 설치된 게임 폴더와, 자동 업데이트로 내려받은 폴더 중 더 새로운 쪽을 쓴다.
const bundleDir = path.join(__dirname, 'game');
let bundleManifest = null;
try { bundleManifest = JSON.parse(fs.readFileSync(path.join(__dirname, 'bundle.json'), 'utf8')); } catch { /* 개발 중에는 없을 수 있다 */ }
const origin = 'finny://garden';
const gameURL = origin + '/index.html';
protocol.registerSchemesAsPrivileged([{ scheme: 'finny', privileges: { standard: true, secure: true, supportFetchAPI: true } }]);
app.setPath('userData', path.join(app.getPath('appData'), 'FinnysField'));
// Stable taskbar identity, independent of the versioned game content directory.
const appId = 'FinnysField.Garden';
const title = '놀러와요 피니의 밭';
const shortcutIcon = path.join(path.dirname(process.execPath), 'FinnyLeaf-203.ico');
if (process.platform === 'win32') app.setAppUserModelId(appId);
function refreshShortcuts() {
  if (process.platform !== 'win32' || !app.isPackaged) return;
  const programs = path.join(app.getPath('appData'), 'Microsoft', 'Windows', 'Start Menu', 'Programs');
  for (const dir of [programs, app.getPath('desktop')]) {
    for (const name of [title, 'FinnysField']) {
      const file = path.join(dir, name + '.lnk');
      if (!fs.existsSync(file)) continue;
      try {
        // Leave user-created links to other installations alone.
        if (path.resolve(shell.readShortcutLink(file).target).toLowerCase() !== process.execPath.toLowerCase()) continue;
        shell.writeShortcutLink(file, 'update', { icon: shortcutIcon, iconIndex: 0, appUserModelId: appId });
      } catch (error) { note('shortcut: ' + error.message); }
    }
  }
}
const dataDir = path.join(app.getPath('userData'), 'updates');
const active = updater.resolve({ bundleDir, bundleManifest, dataDir });
let root = active.root;   // 시작할 때 새 버전을 받으면 그 폴더로 바뀐다
updater.cleanup({ dataDir, keep: active.source === 'update' ? active.manifest.dir : '' });
function note(text) { try { fs.mkdirSync(dataDir, { recursive: true }); fs.appendFileSync(path.join(dataDir, 'update.log'), `${new Date().toISOString()} ${text}\n`); } catch { /* 기록 실패는 무시 */ } }
// 두 알림 모두 같은 준비 조건과 수신 확인을 쓴다. 응답이 유실되어도 '나중에'를 취소하지 않는다.
const updateNotice = (id, show) => `(() => {
  if (location.href !== '${gameURL}' || document.readyState !== 'complete' || !document.body ||
      !window.GardenScene || !document.getElementById('loading')?.classList.contains('hidden')) return false;
  if (window.finnyUpdateShown || document.getElementById('${id}')) return true;
  ${show}
  window.finnyUpdateShown = true;
  return true;
})()`;
// 새 버전을 다 받으면 화면 구석에 알림을 띄운다. 누르면 저장한 뒤 다시 시작한다.
const banner = updateNotice('finnyUpdate', `
  const box = document.createElement('div'); box.id = 'finnyUpdate'; box.setAttribute('role', 'status');
  box.style.cssText = 'position:fixed;left:18px;bottom:18px;z-index:2147483000;display:flex;align-items:center;gap:10px;padding:12px 14px;border-radius:14px;background:#fffaf0;color:#2b2319;border:2px solid #2f6650;box-shadow:0 6px 18px #0004;font:16px/1.4 sans-serif';
  const text = document.createElement('span'); text.textContent = '새 버전을 받았습니다. 다시 시작하면 적용됩니다.';
  const button = (label, primary) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = label; b.style.cssText = 'padding:7px 14px;border-radius:999px;cursor:pointer;font:inherit;border:1.5px solid #2f6650;background:' + (primary ? '#2f6650' : '#fffaf0') + ';color:' + (primary ? '#fffdf2' : '#2f6650'); return b; };
  const now = button('저장 후 다시 시작', true), later = button('나중에', false);
  now.onclick = () => {
    const request = new CustomEvent('finny-save-before-update', {cancelable:true, detail:{ready:false}});
    if (!window.dispatchEvent(request) || !request.detail.ready) {
      text.textContent = request.detail.busy ? '화면 전환이 끝나면 다시 시도해 주세요.' :
        '저장을 확인하지 못했습니다. 진행을 내보내거나 다시 시도해 주세요.';
      return;
    }
    now.disabled = later.disabled = true;
    location.href = 'finny://garden/__restart';
  };
  later.onclick = () => box.remove();
  box.append(text, now, later); document.body.append(box);
`);
// 시작할 때 새 버전을 바로 적용했으면 6초간 알린다. 재시작할 필요는 없다.
const applied = updateNotice('finnyUpdated', `
  if (document.hidden) return false;
  const box = document.createElement('div'); box.id = 'finnyUpdated'; box.setAttribute('role', 'status');
  box.style.cssText = 'position:fixed;left:18px;bottom:18px;z-index:2147483000;padding:12px 16px;border-radius:14px;background:#fffaf0;color:#2b2319;border:2px solid #2f6650;box-shadow:0 6px 18px #0004;font:16px/1.4 sans-serif;transition:opacity .5s';
  box.textContent = '새 버전으로 업데이트했습니다.';
  document.body.append(box);
  setTimeout(() => { box.style.opacity = '0'; setTimeout(() => box.remove(), 600); }, 6000);
`);
const noteResult = result => note(`${result.status}${result.commit ? ' ' + result.commit.slice(0, 7) : ''}${result.changed != null ? ' changed=' + result.changed : ''}${result.reason ? ' ' + result.reason : ''}`);
// 게임을 띄우기 전에 새 버전부터 확인한다. 한 번만 켜도 최신 버전으로 시작한다.
// 10초 안에 다 받지 못하면(느린 통신) 지금 버전으로 먼저 시작하고, 다 받은 뒤 구석 알림으로 알린다.
const WAIT_FOR_UPDATE = 10000;
const splash = 'data:text/html;charset=utf-8,' + encodeURIComponent('<!doctype html><meta charset="utf-8"><title>놀러와요 피니의 밭</title><body style="margin:0;height:100vh;display:grid;place-items:center;background:#203b30;color:#f5ecd2;font:20px/1.5 sans-serif">새 버전을 확인하는 중입니다…</body>');
// 내려받기와 게임 문서 로드 중 어느 쪽이 먼저 끝나도 같은 경로로 보낸다.
function notifyAfterLoad(win, script, pending) {
  const page = win.webContents;
  let loaded = false, updated = !pending, sending = false, stopped = false;
  let timer, delay = 250;
  function stop() {
    stopped = true;
    clearTimeout(timer);
    page.removeListener('did-finish-load', onLoad);
    win.removeListener('closed', stop);
  }
  function onLoad() {
    loaded = page.getURL() === gameURL;
    deliver();
  }
  async function deliver() {
    if (stopped || sending || !loaded || !updated) return;
    if (win.isDestroyed() || page.isDestroyed()) return stop();
    if (page.getURL() !== gameURL) return;
    clearTimeout(timer);
    sending = true;
    try {
      if (!page.isLoadingMainFrame() && await page.executeJavaScript(script) === true) return stop();
    } catch (error) {
      if (!stopped) note('update banner: ' + error.message);
    } finally { sending = false; }
    if (stopped) return;
    timer = setTimeout(deliver, delay);
    delay = Math.min(5000, delay * 2);
  }
  page.on('did-finish-load', onLoad);
  win.once('closed', stop);
  if (pending) pending.then(result => {
    noteResult(result);
    if (result.status !== 'updated') return stop();
    updated = true;
    deliver();
  }).catch(error => { stop(); note('error ' + error); });
}
async function startGame() {
  const win = window;
  let timer;
  try {
    win.loadURL(splash).catch(() => {});
    const pending = updater.check({ bundleDir, bundleManifest, dataDir, log: note });
    const result = await Promise.race([pending, new Promise(done => { timer = setTimeout(() => done(null), WAIT_FOR_UPDATE); })]);
    if (result) {
      noteResult(result);
      if (result.status === 'updated') {
        root = updater.resolve({ bundleDir, bundleManifest, dataDir }).root;
        if (!win.isDestroyed() && root !== active.root) notifyAfterLoad(win, applied);
      }
    } else if (!win.isDestroyed()) {
      note('update still downloading: starting the current version');
      notifyAfterLoad(win, banner, pending);
    }
  } catch (error) { note('error ' + (error && error.message || error)); }
  finally { clearTimeout(timer); }
  if (!win.isDestroyed()) win.loadURL(gameURL).catch(error => note('game load: ' + error.message));
}
let window;
const windowFile = path.join(app.getPath('userData'), 'window.json');
function fitWindow(bounds, area) {
  const clamp = (v, a, b) => Math.max(a, Math.min(v, b));
  const minWidth = Math.min(640, area.width), minHeight = Math.min(480, area.height);
  const width = clamp(bounds.width, minWidth, area.width);
  const height = clamp(bounds.height, minHeight, area.height);
  const x = clamp(bounds.x, area.x, area.x + area.width - width);
  const y = clamp(bounds.y, area.y, area.y + area.height - height);
  return { x, y, width, height, minWidth, minHeight };
}
function initialWindow() {
  try {
    const b = JSON.parse(fs.readFileSync(windowFile, 'utf8'));
    if ([b.x,b.y,b.width,b.height].every(v => Number.isInteger(v) && Math.abs(v) < 100000)
        && b.width > 0 && b.height > 0) {
      const rect = fitWindow(b, screen.getDisplayMatching(b).workArea);
      if (b.maximized === true) rect.maximized = true;
      return rect;
    }
  } catch { /* First launch or unreadable preferences. */ }
  const a = screen.getPrimaryDisplay().workArea;
  return fitWindow({ x:a.x+Math.round((a.width-1366)/2), y:a.y+Math.round((a.height-820)/2),
    width:1366, height:820 }, a);
}
function watchDisplays(win) {
  let timer;
  let displayId = screen.getDisplayMatching(win.getBounds()).id;
  const recover = () => {
    clearTimeout(timer);
    timer = setTimeout(() => {
      if (win.isDestroyed() || win.isMinimized()) return;
      const b = win.getBounds();
      const display = screen.getDisplayMatching(b);
      displayId = display.id;
      if (!win.isFullScreen() && !win.isMaximized()) {
        const { minWidth, minHeight, ...rect } = fitWindow(b, display.workArea);
        win.setMinimumSize(minWidth, minHeight);
        if (Object.keys(rect).some(k => rect[k] !== b[k])) win.setBounds(rect);
      }
      win.webContents.executeJavaScript("window.dispatchEvent(new Event('finny-display'))").catch(() => {});
    }, 120);
  };
  const events = ['display-removed','display-added','display-metrics-changed'];
  for (const event of events) screen.on(event, recover);
  // Windows emits 'moved' at the end of a drag. Switching monitors may
  // change the available DIP bounds without changing either monitor's metrics.
  win.on('moved', () => {
    if (!win.isMinimized() && screen.getDisplayMatching(win.getBounds()).id !== displayId) recover();
  });
  for (const event of ['restore','unmaximize','leave-full-screen','enter-full-screen']) win.on(event, recover);
  win.on('close', () => {
    try { fs.writeFileSync(windowFile, JSON.stringify({...win.getNormalBounds(), maximized:win.isMaximized()})); }
    catch (err) { note('window preferences: '+err.message); }
  });
  win.once('closed', () => {
    clearTimeout(timer);
    for (const event of events) screen.removeListener(event, recover);
  });
}
function openWindow() {
  const { maximized, ...bounds } = initialWindow();
  const icon = nativeImage.createFromPath(path.join(root, 'assets', 'leaf-512.png'));
  window = new BrowserWindow({ ...bounds, icon,
    title: '놀러와요 피니의 밭', autoHideMenuBar: true, backgroundColor: '#203b30',
    webPreferences: { sandbox: true, contextIsolation: true, nodeIntegration: false, devTools: false } });
  if (process.platform === 'win32' && app.isPackaged) {
    window.setAppDetails({ appId, appIconPath: shortcutIcon, appIconIndex: 0,
      relaunchCommand: '"' + process.execPath + '"', relaunchDisplayName: title });
    window.setIcon(icon);
  }
  watchDisplays(window);
  window.removeMenu();
  if (maximized) window.maximize();
  window.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
  let restarting = false;
  window.webContents.on('will-navigate', (event, url) => {
    if (url !== gameURL) event.preventDefault();
    if (url === origin + '/__restart' && !restarting) {
      restarting = true;
      app.relaunch();
      app.quit();
    }
  });
  window.webContents.on('before-input-event', (event,input) => {
    if (input.type === 'keyDown' && input.key === 'F11' && !input.isAutoRepeat) {
      event.preventDefault(); window.setFullScreen(!window.isFullScreen());
    }
  });
  startGame();
}
if (!app.requestSingleInstanceLock()) app.quit();
else {
  app.on('second-instance', () => { if(window){ if(window.isMinimized())window.restore(); window.focus(); } });
  app.whenReady().then(() => {
    refreshShortcuts();
    protocol.handle('finny', request => {
      const url = new URL(request.url);
      if (url.host !== 'garden') return new Response(null,{status:403});
      const name = url.pathname.slice(1);
      if (!/^(assets\/)?[a-zA-Z0-9_.-]+$/.test(name) || !/\.(html|css|js|webp|woff2|ico|png|webmanifest)$/.test(name)) return new Response(null,{status:404});
      return net.fetch(pathToFileURL(path.join(root,name)).href);
    });
    session.defaultSession.setPermissionRequestHandler((_wc,_permission,done)=>done(false));
    const holds = new Set();
    function notifyPower() {
      if (!window || window.isDestroyed()) return;
      window.webContents.executeJavaScript(
        `window.dispatchEvent(new CustomEvent('finny-power',{detail:${holds.size > 0}}))`
      ).catch(() => {});
    }
    for (const [start, end] of [['lock-screen','unlock-screen'], ['suspend','resume']]) {
      powerMonitor.on(start, () => { holds.add(start); notifyPower(); });
      powerMonitor.on(end, () => { holds.delete(start); notifyPower(); });
    }
    openWindow();
    window.webContents.on('did-finish-load', notifyPower);
  });
}
app.on('window-all-closed', () => app.quit());
