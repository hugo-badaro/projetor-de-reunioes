// App de computador (Windows e Mac): abre o painel e põe o telão sozinho na segunda tela.
const {app, BrowserWindow, Menu, screen, shell, ipcMain} = require('electron');
const path = require('path');

const SAFE = /^(https:|mailto:)/;
let win;

function telaoOptions() {
  const primary = screen.getPrimaryDisplay();
  const ext = screen.getAllDisplays().find(d => d.id !== primary.id);
  const b = (ext || primary).bounds;
  return ext
    ? {x: b.x, y: b.y, width: b.width, height: b.height, frame: false, fullscreen: true, backgroundColor: '#000', title: 'Telão'}
    : {width: 1280, height: 720, center: true, backgroundColor: '#000', autoHideMenuBar: true, title: 'Telão'};
}

function createWindow() {
  win = new BrowserWindow({
    width: 1440, height: 900, minWidth: 1000, minHeight: 640, backgroundColor: '#0b1430', title: 'Projetor de Reuniões', icon: path.join(__dirname, '..', 'web', 'icon-512.png'),
    autoHideMenuBar: true, show: false,
    webPreferences: {preload: path.join(__dirname, 'preload.js'), contextIsolation: true, sandbox: true, spellcheck: false}
  });
  win.loadFile(path.join(__dirname, '..', 'web', 'index.html'));
  win.once('ready-to-show', () => {win.maximize(); win.show()});
  win.webContents.setWindowOpenHandler(({url, frameName}) => {
    if (frameName === 'telao') return {action: 'allow', overrideBrowserWindowOptions: telaoOptions()};
    if (SAFE.test(url)) shell.openExternal(url);
    return {action: 'deny'};
  });
  win.webContents.on('will-navigate', (e, url) => {if (!url.startsWith('file:')) {e.preventDefault(); if (SAFE.test(url)) shell.openExternal(url)}});
  win.on('closed', () => {win = null; if (process.platform !== 'darwin') app.quit()});

  if (process.env.PC_SMOKE) {  // teste automático: clica em "Abrir telão" com o mouse, projeta e fecha
    win.once('show', () => setTimeout(async () => {
      const js = q => win.webContents.executeJavaScript(q);
      const [x, y] = await js(`(()=>{const r=document.querySelector('#bWin').getBoundingClientRect();return [Math.round(r.x+r.width/2),Math.round(r.y+r.height/2)]})()`);
      win.webContents.sendInputEvent({type: 'mouseDown', x, y, button: 'left', clickCount: 1});
      win.webContents.sendInputEvent({type: 'mouseUp', x, y, button: 'left', clickCount: 1});
      await new Promise(r => setTimeout(r, 1500));
      const r = await js(`document.querySelector('#list .row').click();document.querySelector('[data-i="0"]').click();
        [document.querySelector('#pill').textContent.trim(), document.querySelector('#toast').textContent].join(' | ')`);
      const tel = BrowserWindow.getAllWindows().find(w => w !== win);
      const t = tel ? await tel.webContents.executeJavaScript(`(document.querySelector('.s-text')?.textContent||'').split('\\n')[0]+' | fonte '+document.querySelector('.s-text')?.style.fontSize`) : '-';
      console.log('SMOKE', r, '| janelas:', BrowserWindow.getAllWindows().length, '| telão:', t);
      setTimeout(() => app.quit(), 500);
    }, 1500));
  }
}

ipcMain.on('open-external', (e, url) => {if (typeof url === 'string' && SAFE.test(url)) shell.openExternal(url)});

const mac = process.platform === 'darwin';
Menu.setApplicationMenu(Menu.buildFromTemplate([
  ...(mac ? [{role: 'appMenu'}] : []),
  {label: 'Editar', submenu: [{role: 'undo', label: 'Desfazer'}, {role: 'redo', label: 'Refazer'}, {type: 'separator'}, {role: 'cut', label: 'Recortar'}, {role: 'copy', label: 'Copiar'}, {role: 'paste', label: 'Colar'}, {role: 'selectAll', label: 'Selecionar tudo'}]},
  {label: 'Telão', submenu: [{label: 'Abrir telão', accelerator: 'CmdOrCtrl+T', click: () => win?.webContents.send('telao')}, {role: 'togglefullscreen', label: 'Tela cheia do painel'}]},
  {label: 'Exibir', submenu: [{role: 'resetZoom', label: 'Tamanho normal'}, {role: 'zoomIn', label: 'Aumentar'}, {role: 'zoomOut', label: 'Diminuir'}, {type: 'separator'}, {role: 'reload', label: 'Recarregar'}]}
]));

if (!app.requestSingleInstanceLock()) app.quit();
else {
  app.on('second-instance', () => {if (win) {if (win.isMinimized()) win.restore(); win.focus()}});
  app.whenReady().then(createWindow);
  app.on('activate', () => {if (!win) createWindow()});
  app.on('window-all-closed', () => {if (!mac) app.quit()});
}
