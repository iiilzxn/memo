import { app } from 'electron'
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'fs'
import { join, dirname } from 'path'

interface TodoItem {
  id: string
  content: string
  deadline: string | null
  status: 'pending' | 'completed' | 'deferred'
  deferDate: string | null
  autoCreatedDate: string | null
  originDate: string
  order: number
  createdAt: string
  completedAt: string | null
}

interface AppConfig {
  windowX?: number
  windowY?: number
  isExpanded?: boolean
}

interface AppData {
  todos: TodoItem[]
  config: AppConfig
}

const DATA_FILE = join(app.getPath('userData'), 'memo-data.json')

function ensureDir(): void {
  const dir = dirname(DATA_FILE)
  if (!existsSync(dir)) {
    mkdirSync(dir, { recursive: true })
  }
}

export function loadData(): AppData {
  ensureDir()
  try {
    if (existsSync(DATA_FILE)) {
      const raw = readFileSync(DATA_FILE, 'utf-8')
      return JSON.parse(raw)
    }
  } catch {
    // Return default if file is corrupted
  }
  return { todos: [], config: {} }
}

export function saveData(data: AppData): void {
  ensureDir()
  try {
    writeFileSync(DATA_FILE, JSON.stringify(data, null, 2), 'utf-8')
  } catch (err) {
    console.error('Failed to save data:', err)
  }
}

export function loadConfig(): AppConfig {
  return loadData().config
}

export function saveConfig(config: Partial<AppConfig>): void {
  const data = loadData()
  data.config = { ...data.config, ...config }
  saveData(data)
}
