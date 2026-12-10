const { app, BrowserWindow, protocol, net, session } = require('electron');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const root = path.join(__dirname, 'game');
const origin = 'finny://garden';
protocol.registerSchemesAsPrivileged([{ scheme: 'finny', privileges: { standard: true, secure: true, supportFetchAPI: true } }]);
app.setPath('userData', path.join(app.getPath('appData'), 'FinnysField'));
let window;
function openWindow() {
  window = new BrowserWindow({ width: 1366, height: 820, minWidth: 800, minHeight: 520,
    title: '놀러와요 피니의 밭', autoHideMenuBar: true, backgroundColor: '#203b30',
    webPreferences: { sandbox: true, contextIsolation: true, nodeIntegration: false, devTools: false } });
  window.removeMenu();
  window.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
  window.webContents.on('will-navigate', (event, url) => { if (url !== origin + '/index.html') event.preventDefault(); });
  window.webContents.on('before-input-event', (event,input) => {
    if (input.type === 'keyDown' && input.key === 'F11' && !input.isAutoRepeat) {
      event.preventDefault(); window.setFullScreen(!window.isFullScreen());
    }
  });
  window.loadURL(origin + '/index.html');
}
if (!app.requestSingleInstanceLock()) app.quit();
else {
  app.on('second-instance', () => { if(window){ if(window.isMinimized())window.restore(); window.focus(); } });
  app.whenReady().then(() => {
    protocol.handle('finny', request => {
      const url = new URL(request.url);
      if (url.host !== 'garden') return new Response(null,{status:403});
      const name = url.pathname.slice(1);
      if (!/^(assets\/)?[a-zA-Z0-9_.-]+$/.test(name) || !/\.(html|css|js|webp|woff2)$/.test(name)) return new Response(null,{status:404});
      return net.fetch(pathToFileURL(path.join(root,name)).href);
    });
    session.defaultSession.setPermissionRequestHandler((_wc,_permission,done)=>done(false));
    openWindow();
  });
}
app.on('window-all-closed', () => app.quit());
