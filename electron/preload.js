const {contextBridge, ipcRenderer} = require('electron');
contextBridge.exposeInMainWorld('desktop', {
  openExternal: url => ipcRenderer.send('open-external', url),
  onTelao: cb => ipcRenderer.on('telao', () => cb())
});
