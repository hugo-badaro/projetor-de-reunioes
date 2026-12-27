const {contextBridge, ipcRenderer} = require('electron');
contextBridge.exposeInMainWorld('desktop', {
  openExternal: url => ipcRenderer.send('open-external', url),
  onTelao: cb => ipcRenderer.on('telao', () => cb()),
  telao: cmd => ipcRenderer.send('telao-cmd', cmd),            // 'fs' | 'exit' | 'close' | 'next'
  displays: () => ipcRenderer.invoke('displays'),
  setTelaoDisplay: id => ipcRenderer.send('telao-display', id),
  onUpdate: cb => ipcRenderer.on('upd', (e, o) => cb(o)),
  onUpdateMenu: cb => ipcRenderer.on('upd-menu', () => cb()),
  setAwake: on => ipcRenderer.send('awake', !!on),
  checkUpdate: () => ipcRenderer.send('upd-check'),
  downloadUpdate: () => ipcRenderer.send('upd-download'),
  installUpdate: () => ipcRenderer.send('upd-install')
});
