export interface Todo {
  id: string
  content: string
  deadline: string | null       // ISO datetime "2026-06-21T15:00:00"
  status: 'pending' | 'completed' | 'deferred'
  deferDate: string | null       // "2026-06-22" — manual defer target date
  autoCreatedDate: string | null // "2026-06-20" — auto-created date (deadline not reached)
  originDate: string             // "2026-06-19" — original creation date
  order: number                  // user drag sort
  createdAt: string              // ISO datetime
  completedAt: string | null     // ISO datetime
  lastDeferredAt: string | null  // ISO datetime — when the defer action was triggered
}

export type ThemeMode = 'system' | 'light' | 'dark'

export interface AppConfig {
  windowX?: number
  windowY?: number
  isExpanded?: boolean
  theme?: ThemeMode
  miniTodoCount?: number  // 迷你模式显示待办数量，1–5，默认1
}

export interface AppData {
  todos: Todo[]
  config: AppConfig
}

export interface DateSummary {
  date: string           // "2026-06-21"
  label: string          // "6月21日 周日"
  completed: number
  pending: number
  deferred: number
}

// Electron API exposed via preload
export interface ElectronAPI {
  loadData: () => Promise<AppData>
  saveData: (data: AppData) => Promise<void>
  saveConfig: (config: Partial<AppConfig>) => Promise<void>
  toggleExpand: () => Promise<void>
  setWindowMode: (mode: 'mini' | 'expanded') => Promise<void>
  setMiniHeight: (count: number) => Promise<void>
}

declare global {
  interface Window {
    electronAPI: ElectronAPI
  }
}
