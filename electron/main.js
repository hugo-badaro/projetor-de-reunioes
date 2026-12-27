// App de computador (Windows e Mac): abre o painel, põe o telão em tela cheia no projetor e se atualiza sozinho.
const {app, BrowserWindow, Menu, screen, shell, ipcMain, powerSaveBlocker} = require('electron');
const path = require('path');
const fs = require('fs');

const SAFE = /^(https:|mailto:)/;
const DOWNLOADS = 'https://github.com/hugo-badaro/projetor-de-reunioes/releases/latest/download/';
let win, telao = null, telaoPref = 'auto', manualCheck = false;

// ---------- telão: segunda tela, tela cheia ----------
const primaryId = () => screen.getPrimaryDisplay().id;
function targetDisplay() {  // null = só existe uma tela (ou espelhada): o telão abre em janela, para não cobrir o painel
  const all = screen.getAllDisplays();
  if (telaoPref !== 'auto') {const d = all.find(x => String(x.id) === String(telaoPref)); if (d) return d}
  return all.find(d => d.id !== primaryId()) || null;
}
function telaoOptions() {
  const d = targetDisplay(), b = d?.bounds;
  return d
    ? {x: b.x, y: b.y, width: b.width, height: b.height, frame: false, backgroundColor: '#000', title: 'Telão', autoHideMenuBar: true}
    : {width: 1280, height: 720, center: true, backgroundColor: '#000', autoHideMenuBar: true, title: 'Telão'};
}
function placeTelao(t = telao) {  // leva o telão à tela escolhida e põe em tela cheia
  if (!t || t.isDestroyed()) return;
  const d = targetDisplay();
  if (!d) {if (t.isFullScreen()) t.setFullScreen(false); return}
  const go = () => {if (t.isDestroyed()) return; t.setBounds(d.bounds); t.setFullScreen(true)};
  if (t.isFullScreen()) {t.once('leave-full-screen', () => setTimeout(go, 80)); t.setFullScreen(false)} else go();
}
function telaoCmd(cmd) {
  if (!telao || telao.isDestroyed()) return;
  if (cmd === 'fs') {telao.isFullScreen() ? telao.setFullScreen(false) : (targetDisplay() ? placeTelao() : telao.setFullScreen(true))}
  else if (cmd === 'exit') telao.isFullScreen() && telao.setFullScreen(false);
  else if (cmd === 'close') telao.close();
  else if (cmd === 'next') {  // passa o telão para a próxima tela
    const all = screen.getAllDisplays(); const cur = screen.getDisplayMatching(telao.getBounds());
    const nx = all[(all.findIndex(d => d.id === cur.id) + 1) % all.length]; telaoPref = nx.id; placeTelao();
  }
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
  win.webContents.on('did-create-window', child => {
    telao = child; child.setMenuBarVisibility(false);
    child.on('closed', () => {if (telao === child) telao = null});
    placeTelao(child); setTimeout(() => {if (!child.isDestroyed() && targetDisplay() && !child.isFullScreen()) placeTelao(child)}, 500);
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
      console.log('SMOKE', r, '| janelas:', BrowserWindow.getAllWindows().length, '| telas:', screen.getAllDisplays().length, '| telão em tela cheia:', !!tel && tel.isFullScreen(), '| telão:', t);
      if (process.env.PC_SMOKE === 'fs' && tel) {  // alterna a tela cheia do telão duas vezes
        telaoCmd('fs'); await new Promise(r => setTimeout(r, 1500)); const a = tel.isFullScreen();
        telaoCmd('fs'); await new Promise(r => setTimeout(r, 1500)); console.log('SMOKE-FS entrou:', a, '| saiu:', !tel.isFullScreen());
      }
      setTimeout(() => app.quit(), 500);
    }, 1500));
  }
}

// ---------- atualização dentro do aplicativo ----------
let updater = null, updInfo = null, updBusy = false;
try {updater = require('electron-updater').autoUpdater} catch {}
// registro da atualização (para descobrir o motivo se algo falhar): %APPDATA%/Projetor de Reuniões/atualizacao.log
const logUpd = (...a) => {try {fs.appendFileSync(path.join(app.getPath('userData'), 'atualizacao.log'), new Date().toISOString() + ' ' + a.map(x => (x && x.stack) || String(x)).join(' ') + '\n')} catch {}};
// mantém a tela do computador e do projetor ligadas (sem protetor de tela) enquanto o app estiver aberto
let awakeId = null;
const setAwake = on => {if (on && awakeId === null) awakeId = powerSaveBlocker.start('prevent-display-sleep'); else if (!on && awakeId !== null) {powerSaveBlocker.stop(awakeId); awakeId = null}};
ipcMain.on('awake', (e, on) => setAwake(!!on));
const sendUpd = o => {if (win && !win.isDestroyed()) win.webContents.send('upd', o)};
function setupUpdater() {
  if (!updater || !app.isPackaged) return;
  updater.autoDownload = false; updater.autoInstallOnAppQuit = true; updater.logger = {info: (...a) => logUpd('info', ...a), warn: (...a) => logUpd('warn', ...a), error: (...a) => logUpd('error', ...a), debug: () => {}};
  updater.on('update-available', i => {updInfo = i; logUpd('nova versão', i.version)}); updater.on('update-available', i => sendUpd({s: 'available', v: i.version, mac: process.platform === 'darwin'}));
  updater.on('update-not-available', () => {if (manualCheck) sendUpd({s: 'none'}); manualCheck = false});
  updater.on('download-progress', p => sendUpd({s: 'downloading', pct: Math.round(p.percent)}));
  updater.on('update-downloaded', i => {updBusy = false; sendUpd({s: 'ready', v: i.version})});
  updater.on('error', e => {logUpd('erro', e); if (manualCheck || updBusy) sendUpd({s: 'error', msg: String(e?.message || e).slice(0, 140)}); manualCheck = false; updBusy = false});
  setTimeout(check, 10000); setInterval(check, 3600 * 1000);
}
const check = () => updater.checkForUpdates().catch(() => {});
ipcMain.on('upd-check', () => {manualCheck = true; if (updater && app.isPackaged) check(); else sendUpd({s: 'none', dev: true})});
ipcMain.on('upd-download', () => {
  if (process.platform === 'darwin') shell.openExternal(DOWNLOADS + 'Projetor-de-Reunioes-Mac.dmg');  // sem assinatura da Apple o Mac não instala sozinho
  else (async () => {  // se o app não guardou a busca anterior, busca de novo antes de baixar
    try {
      updBusy = true; sendUpd({s: 'downloading', pct: 0});
      if (!updInfo) await updater.checkForUpdates();
      await updater.downloadUpdate();
    } catch (e) {updBusy = false; logUpd('erro ao baixar', e); sendUpd({s: 'error', msg: String(e?.message || e).slice(0, 140)})}
  })();
});
ipcMain.on('upd-install', () => {  // fecha todas as janelas (inclusive o telão) e instala; o app reabre sozinho
  logUpd('instalando');
  for (const w of BrowserWindow.getAllWindows()) if (!w.isDestroyed()) w.removeAllListeners('close');
  setImmediate(() => updater?.quitAndInstall(false, true));
});

// ---------- ponte com o painel ----------
ipcMain.on('open-external', (e, url) => {if (typeof url === 'string' && SAFE.test(url)) shell.openExternal(url)});
ipcMain.on('telao-cmd', (e, cmd) => {if (['fs', 'exit', 'close', 'next'].includes(cmd)) telaoCmd(cmd)});
ipcMain.on('telao-display', (e, id) => {telaoPref = id === 'auto' ? 'auto' : String(id); placeTelao()});
ipcMain.handle('displays', () => screen.getAllDisplays().map((d, i) => ({id: d.id, primary: d.id === primaryId(), label: `Tela ${i + 1}${d.id === primaryId() ? ' (principal)' : ''} · ${d.size.width}×${d.size.height}`})));

const mac = process.platform === 'darwin';
Menu.setApplicationMenu(Menu.buildFromTemplate([
  ...(mac ? [{role: 'appMenu'}] : []),
  {label: 'Editar', submenu: [{role: 'undo', label: 'Desfazer'}, {role: 'redo', label: 'Refazer'}, {type: 'separator'}, {role: 'cut', label: 'Recortar'}, {role: 'copy', label: 'Copiar'}, {role: 'paste', label: 'Colar'}, {role: 'selectAll', label: 'Selecionar tudo'}]},
  {label: 'Telão', submenu: [
    {label: 'Abrir telão', accelerator: 'CmdOrCtrl+T', click: () => win?.webContents.send('telao')},
    {label: 'Telão em tela cheia / em janela', accelerator: 'CmdOrCtrl+Shift+F', click: () => telaoCmd('fs')},
    {label: 'Mandar o telão para a outra tela', accelerator: 'CmdOrCtrl+Shift+M', click: () => telaoCmd('next')},
    {label: 'Fechar telão', accelerator: 'CmdOrCtrl+Shift+W', click: () => telaoCmd('close')},
    {type: 'separator'}, {role: 'togglefullscreen', label: 'Tela cheia do painel'}]},
  {label: 'Exibir', submenu: [{role: 'resetZoom', label: 'Tamanho normal'}, {role: 'zoomIn', label: 'Aumentar'}, {role: 'zoomOut', label: 'Diminuir'}, {type: 'separator'}, {role: 'reload', label: 'Recarregar'}]},
  {label: 'Ajuda', submenu: [{label: 'Procurar atualização', click: () => win?.webContents.send('upd-menu')}]}
]));

if (!app.requestSingleInstanceLock()) app.quit();
else {
  app.on('second-instance', () => {if (win) {if (win.isMinimized()) win.restore(); win.focus()}});
  app.whenReady().then(() => {
    createWindow(); setupUpdater(); setAwake(true);
    for (const ev of ['display-added', 'display-removed', 'display-metrics-changed']) screen.on(ev, () => placeTelao());
  });
  app.on('activate', () => {if (!win) createWindow()});
  app.on('window-all-closed', () => {if (!mac) app.quit()});
}
