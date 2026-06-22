import { BrowserWindow, screen, app } from 'electron'
import { join } from 'path'
import { loadConfig, saveConfig } from './store'

let win: BrowserWindow | null = null

const MINI_WIDTH = 340
const MINI_HEIGHT = 56
const EXPANDED_WIDTH = 720
const EXPANDED_HEIGHT = 520

// Debounced position save
let savePositionTimer: ReturnType<typeof setTimeout> | null = null
function savePosition() {
  if (!win) return
  if (savePositionTimer) clearTimeout(savePositionTimer)
  savePositionTimer = setTimeout(() => {
    if (win) {
      const [x, y] = win.getPosition()
      saveConfig({ windowX: x, windowY: y })
    }
  }, 500)
}

export function createWindow(): BrowserWindow {
  const config = loadConfig()

  // Default position: bottom-left corner
  const primaryDisplay = screen.getPrimaryDisplay()
  const { workArea } = primaryDisplay

  const defaultX = workArea.x + 20
  const defaultY = workArea.y + workArea.height - MINI_HEIGHT - 20

  const windowX = config.windowX ?? defaultX
  const windowY = config.windowY ?? defaultY
  const windowWidth = config.isExpanded ? EXPANDED_WIDTH : MINI_WIDTH
  const windowHeight = config.isExpanded ? EXPANDED_HEIGHT : MINI_HEIGHT

  win = new BrowserWindow({
    x: windowX,
    y: windowY,
    width: windowWidth,
    height: windowHeight,
    frame: false,
    alwaysOnTop: true,
    skipTaskbar: false,
    resizable: true,
    transparent: true,
    backgroundColor: '#00000000',
    webPreferences: {
      preload: join(__dirname, '../preload/index.js'),
      sandbox: false
    }
  })

  // Save position when window moves (debounced)
  win.on('moved', () => savePosition())

  // Save position when window is closed
  win.on('close', () => {
    if (win) {
      const [x, y] = win.getPosition()
      const bounds = win.getBounds()
      saveConfig({
        windowX: x,
        windowY: y,
        isExpanded: bounds.width > 400
      })
    }
  })

  if (!app.isPackaged && process.env['ELECTRON_RENDERER_URL']) {
    win.loadURL(process.env['ELECTRON_RENDERER_URL'])
  } else {
    win.loadFile(join(__dirname, '../renderer/index.html'))
  }

  return win
}

export function getWindow(): BrowserWindow | null {
  return win
}

export function setWindowMode(mode: 'mini' | 'expanded'): void {
  if (!win) return

  const bounds = win.getBounds()

  if (mode === 'mini') {
    win.setMinimumSize(280, 48)
    win.setBounds({
      x: bounds.x,
      y: bounds.y + (EXPANDED_HEIGHT - MINI_HEIGHT), // keep bottom aligned
      width: MINI_WIDTH,
      height: MINI_HEIGHT
    })
    win.setResizable(false)
  } else {
    win.setMinimumSize(500, 400)
    // Expand upward from current position (keep bottom edge)
    const newY = Math.max(0, bounds.y - (EXPANDED_HEIGHT - MINI_HEIGHT))
    win.setBounds({
      x: Math.max(0, bounds.x),
      y: newY,
      width: EXPANDED_WIDTH,
      height: EXPANDED_HEIGHT
    })
    win.setResizable(true)
  }

  saveConfig({ isExpanded: mode === 'expanded' })
}

export function toggleWindowMode(): void {
  if (!win) return
  const isExpanded = win.getBounds().width > 400
  setWindowMode(isExpanded ? 'mini' : 'expanded')
}

export function setMiniHeight(count: number): void {
  if (!win) return
  // Only applies in mini mode
  const bounds = win.getBounds()
  if (bounds.width > 400) return // expanded mode, ignore

  const clamped = Math.max(1, Math.min(5, Math.round(count)))
  const height = MINI_HEIGHT + (clamped - 1) * 24
  win.setBounds({
    x: bounds.x,
    y: bounds.y - (height - bounds.height), // keep bottom aligned
    width: MINI_WIDTH,
    height
  })
}
