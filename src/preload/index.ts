import { contextBridge, ipcRenderer } from 'electron'

const api = {
  loadData: () => ipcRenderer.invoke('load-data'),
  saveData: (data: unknown) => ipcRenderer.invoke('save-data', data),
  saveConfig: (config: unknown) => ipcRenderer.invoke('save-config', config),
  toggleExpand: () => ipcRenderer.invoke('toggle-expand'),
  setWindowMode: (mode: 'mini' | 'expanded') => ipcRenderer.invoke('set-window-mode', mode)
}

contextBridge.exposeInMainWorld('electronAPI', api)

export type ElectronAPI = typeof api
