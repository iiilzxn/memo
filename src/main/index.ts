import { app, BrowserWindow, ipcMain } from 'electron'
import { createWindow, getWindow, setWindowMode, toggleWindowMode, setMiniHeight } from './window'
import { createTray } from './tray'
import { loadData, saveData, saveConfig } from './store'

let mainWindow: BrowserWindow | null = null

app.whenReady().then(async () => {
  mainWindow = createWindow()
  createTray(mainWindow)

  // IPC handlers
  ipcMain.handle('load-data', async () => {
    return loadData()
  })

  ipcMain.handle('save-data', async (_event, data) => {
    return saveData(data)
  })

  ipcMain.handle('save-config', async (_event, config) => {
    return saveConfig(config)
  })

  ipcMain.handle('get-window-mode', () => {
    const win = getWindow()
    if (!win) return 'mini'
    return win.getBounds().width > 400 ? 'expanded' : 'mini'
  })

  ipcMain.handle('toggle-expand', () => {
    toggleWindowMode()
  })

  ipcMain.handle('set-window-mode', (_event, mode: 'mini' | 'expanded') => {
    setWindowMode(mode)
  })

  ipcMain.handle('set-mini-height', (_event, count: number) => {
    setMiniHeight(count)
  })

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      mainWindow = createWindow()
    }
  })
})

app.on('window-all-closed', () => {
  // Don't quit on window close — keep running in tray
})

app.on('before-quit', () => {
  // Allow quit
})
