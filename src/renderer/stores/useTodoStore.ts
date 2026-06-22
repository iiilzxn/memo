import { create } from 'zustand'
import { nanoid } from 'nanoid'
import dayjs from 'dayjs'
import type { Todo, AppConfig, ThemeMode } from '../types'

interface TodoState {
  // ---- State ----
  todos: Todo[]
  config: AppConfig
  selectedDate: string        // currently viewed date "YYYY-MM-DD"
  isExpanded: boolean
  showTimeAxis: boolean
  showSettings: boolean
  isReadOnly: boolean         // true when viewing historical dates
  overdueAlert: string | null // alert message (2s auto-dismiss)

  // ---- Actions ----
  init: () => Promise<void>
  addTodo: (content: string, deadline?: string) => void
  editTodo: (id: string, newContent: string) => void
  completeTodo: (id: string) => void
  deleteTodo: (id: string) => void
  undoComplete: (id: string) => void
  deferTodo: (id: string, targetDate?: string) => void
  cancelDefer: (id: string) => void
  setDeadline: (id: string, deadline: string | null) => void
  reorderTodos: (fromIndex: number, toIndex: number) => void
  toggleExpanded: () => Promise<void>
  toggleTimeAxis: () => void
  toggleSettings: () => void
  selectDate: (date: string) => void
  dismissAlert: () => void
  setTheme: (theme: ThemeMode) => void
  setMiniTodoCount: (count: number) => void
}

// Apply theme to <html> element
function applyTheme(theme: ThemeMode) {
  const root = document.documentElement
  if (theme === 'dark') {
    root.classList.add('dark')
  } else if (theme === 'light') {
    root.classList.remove('dark')
  } else {
    // system: follow OS preference
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches
    root.classList.toggle('dark', prefersDark)
  }
}

// Helper: check if a todo belongs to a given date
function belongsToDate(todo: Todo, date: string): boolean {
  // Check if this todo appears on the given date
  const todoDate = dayjs(todo.originDate).format('YYYY-MM-DD')

  // Auto-created for future deadline: appears on the auto-created date
  if (todo.autoCreatedDate) {
    return dayjs(todo.autoCreatedDate).format('YYYY-MM-DD') === date
  }

  // Deferred: appears on the defer target date
  if (todo.deferDate) {
    return dayjs(todo.deferDate).format('YYYY-MM-DD') === date
  }

  // Normal: appears on origin date
  return todoDate === date
}

// Sort todos by priority rules
function sortByPriority(todos: Todo[]): Todo[] {
  return [...todos].sort((a, b) => {
    // 1. Auto-created (deadline not reached) → top
    if (a.autoCreatedDate && !b.autoCreatedDate) return -1
    if (!a.autoCreatedDate && b.autoCreatedDate) return 1

    // 2. Manually deferred → second
    if (a.deferDate && !b.deferDate) return -1
    if (!a.deferDate && b.deferDate) return 1

    // 3. User drag order
    return a.order - b.order
  })
}

// Get all dates that have todos (for time axis)
export function getDatesWithTodos(todos: Todo[]): string[] {
  const dates = new Set<string>()

  for (const todo of todos) {
    // Add origin date
    dates.add(dayjs(todo.originDate).format('YYYY-MM-DD'))

    // Add auto-created dates
    if (todo.autoCreatedDate) {
      dates.add(dayjs(todo.autoCreatedDate).format('YYYY-MM-DD'))
    }

    // Add defer target dates
    if (todo.deferDate) {
      dates.add(dayjs(todo.deferDate).format('YYYY-MM-DD'))
    }
  }

  return Array.from(dates).sort((a, b) => b.localeCompare(a)) // newest first
}

// Calculate overdue count (pending, due date has passed)
// Todos without explicit deadline default to end of their originDate
export function getOverdueCount(todos: Todo[]): number {
  const today = dayjs().format('YYYY-MM-DD')
  const yesterday = dayjs().subtract(1, 'day').format('YYYY-MM-DD')
  return todos.filter(t => {
    if (t.status !== 'pending') return false

    if (t.deadline) {
      // Has explicit deadline: overdue if deadline ≤ yesterday
      return dayjs(t.deadline).format('YYYY-MM-DD') <= yesterday
    } else {
      // No deadline: defaults to originDate 23:59, overdue if originDate < today
      return dayjs(t.originDate).format('YYYY-MM-DD') < today
    }
  }).length
}

// Get summary for a specific date
export function getDateSummary(todos: Todo[], date: string): {
  completed: number
  pending: number
  deferred: number
} {
  const dateTodos = todos.filter(t => {
    const originDate = dayjs(t.originDate).format('YYYY-MM-DD')
    return originDate === date
  })

  return {
    completed: dateTodos.filter(t => t.status === 'completed').length,
    pending: dateTodos.filter(t => t.status === 'pending').length,
    deferred: dateTodos.filter(t => t.status === 'deferred' || t.deferDate !== null).length
  }
}

// Persist helper
let saveTimer: ReturnType<typeof setTimeout> | null = null
function debouncedSave(data: { todos: Todo[]; config: AppConfig }) {
  if (saveTimer) clearTimeout(saveTimer)
  saveTimer = setTimeout(() => {
    window.electronAPI.saveData(data)
  }, 300)
}

// Guard against multiple auto-check initializations (React strict mode)
let autoCheckGuard = false

const today = dayjs().format('YYYY-MM-DD')

export const useTodoStore = create<TodoState>((set, get) => ({
  todos: [],
  config: {},
  selectedDate: today,
  isExpanded: false,
  showTimeAxis: false,
  showSettings: false,
  isReadOnly: false,
  overdueAlert: null,

  init: async () => {
    const data = await window.electronAPI.loadData()
    const config = data.config || {}
    const isExpanded = config.isExpanded ?? false
    const theme = config.theme ?? 'system'

    // Apply theme to document
    applyTheme(theme)

    set({
      todos: data.todos || [],
      config: { ...config, theme },
      selectedDate: today,
      isExpanded,
      showTimeAxis: false
    })

    // Run auto-check for deadlines (guard against strict mode double-init)
    if (!autoCheckGuard) {
      autoCheckGuard = true
      runAutoCheck(get, set)
    }

    // Listen for OS theme changes when in system mode
    window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => {
      const state = get()
      if (state.config.theme === 'system') {
        applyTheme('system')
      }
    })
  },

  addTodo: (content: string, deadline?: string) => {
    const state = get()
    const date = state.selectedDate

    // Validate deadline not in the past
    if (deadline && dayjs(deadline).isBefore(dayjs())) {
      return // silently ignore
    }

    const newTodo: Todo = {
      id: nanoid(),
      content,
      deadline: deadline || null,
      status: 'pending',
      deferDate: null,
      autoCreatedDate: null,
      originDate: date,
      order: state.todos.filter(t => belongsToDate(t, date) && t.status === 'pending').length,
      createdAt: new Date().toISOString(),
      completedAt: null,
      lastDeferredAt: null
    }

    const updated = [...state.todos, newTodo]
    set({ todos: updated })
    debouncedSave({ todos: updated, config: state.config })
  },

  editTodo: (id: string, newContent: string) => {
    const state = get()
    if (!newContent.trim()) return
    const updated = state.todos.map(t =>
      t.id === id ? { ...t, content: newContent.trim() } : t
    )
    set({ todos: updated })
    debouncedSave({ todos: updated, config: state.config })
  },

  completeTodo: (id: string) => {
    const state = get()
    const updated = state.todos.map(t =>
      t.id === id
        ? { ...t, status: 'completed' as const, completedAt: new Date().toISOString() }
        : t
    )
    set({ todos: updated })
    debouncedSave({ todos: updated, config: state.config })
  },

  deleteTodo: (id: string) => {
    const state = get()
    const updated = state.todos.filter(t => t.id !== id)
    set({ todos: updated })
    debouncedSave({ todos: updated, config: state.config })
  },

  undoComplete: (id: string) => {
    const state = get()
    const updated = state.todos.map(t =>
      t.id === id
        ? {
            ...t,
            status: 'pending' as const,
            completedAt: null,
            deferDate: null,
            autoCreatedDate: null,
            lastDeferredAt: null
          }
        : t
    )
    set({ todos: updated })
    debouncedSave({ todos: updated, config: state.config })
  },

  deferTodo: (id: string, targetDate?: string) => {
    const state = get()
    const today = dayjs().format('YYYY-MM-DD')
    const now = dayjs()

    const todo = state.todos.find(t => t.id === id)
    if (!todo) return

    // Prevent deferring the same todo twice on the same day
    if (todo.lastDeferredAt) {
      const lastDeferredDay = dayjs(todo.lastDeferredAt).format('YYYY-MM-DD')
      if (lastDeferredDay === today) return
    }

    // Calculate default target: the day after the todo's effective date
    const effectiveDate = todo.deferDate || todo.originDate
    const nextDay = dayjs(effectiveDate).add(1, 'day').format('YYYY-MM-DD')

    // Use provided target, or default to next day
    const deferTarget = targetDate || nextDay

    const updated = state.todos.map(t => {
      if (t.id !== id) return t
      return {
        ...t,
        status: 'deferred' as const,
        deferDate: deferTarget,
        lastDeferredAt: now.toISOString()
      }
    })

    set({ todos: updated })
    debouncedSave({ todos: updated, config: state.config })
  },

  cancelDefer: (id: string) => {
    const state = get()
    const updated = state.todos.map(t => {
      if (t.id !== id) return t
      return {
        ...t,
        status: 'pending' as const,
        deferDate: null,
        lastDeferredAt: null
      }
    })
    set({ todos: updated })
    debouncedSave({ todos: updated, config: state.config })
  },

  setDeadline: (id: string, deadline: string | null) => {
    // Validate deadline not in the past
    if (deadline && dayjs(deadline).isBefore(dayjs())) {
      return
    }
    const state = get()
    const updated = state.todos.map(t =>
      t.id === id ? { ...t, deadline } : t
    )
    set({ todos: updated })
    debouncedSave({ todos: updated, config: state.config })
  },

  reorderTodos: (fromIndex: number, toIndex: number) => {
    const state = get()
    const date = state.selectedDate
    const dayTodos = state.todos.filter(t =>
      belongsToDate(t, date) && t.status === 'pending'
    )
    const sorted = sortByPriority(dayTodos)

    // Reorder within the sorted list
    const [moved] = sorted.splice(fromIndex, 1)
    sorted.splice(toIndex, 0, moved)

    // Assign new order numbers
    const orderMap = new Map(sorted.map((t, i) => [t.id, i]))

    const updated = state.todos.map(t =>
      orderMap.has(t.id) ? { ...t, order: orderMap.get(t.id)! } : t
    )

    set({ todos: updated })
    debouncedSave({ todos: updated, config: state.config })
  },

  toggleExpanded: async () => {
    const state = get()
    const newExpanded = !state.isExpanded
    const today = dayjs().format('YYYY-MM-DD')

    set({
      isExpanded: newExpanded,
      // When collapsing to mini mode, always reset to today
      selectedDate: newExpanded ? state.selectedDate : today,
      isReadOnly: false
    })

    // Update config
    const newConfig = { ...state.config, isExpanded: newExpanded }
    set({ config: newConfig })
    await window.electronAPI.toggleExpand()

    // If collapsing to mini mode, restore the correct dynamic height
    if (!newExpanded) {
      const count = state.config.miniTodoCount ?? 1
      window.electronAPI.setMiniHeight(count)
    }
  },

  toggleTimeAxis: () => {
    set(s => ({ showTimeAxis: !s.showTimeAxis }))
  },

  toggleSettings: () => {
    set(s => ({ showSettings: !s.showSettings }))
  },

  selectDate: (date: string) => {
    set({
      selectedDate: date,
      isReadOnly: false
    })
  },

  dismissAlert: () => {
    set({ overdueAlert: null })
  },

  setTheme: (theme: ThemeMode) => {
    const state = get()
    applyTheme(theme)
    const newConfig = { ...state.config, theme }
    set({ config: newConfig })
    debouncedSave({ todos: state.todos, config: newConfig })
  },

  setMiniTodoCount: (count: number) => {
    const clamped = Math.max(1, Math.min(5, Math.round(count)))
    const state = get()
    const newConfig = { ...state.config, miniTodoCount: clamped }
    set({ config: newConfig })
    debouncedSave({ todos: state.todos, config: newConfig })
  }
}))

// Auto-check logic: check deadlines every 15 seconds
function runAutoCheck(get: () => TodoState, set: (partial: Partial<TodoState>) => void) {
  // Track already-alerted todos to avoid repeated alerts for the same overdue item
  const alertedIds = new Set<string>()

  const check = () => {
    const state = get()
    const now = dayjs()
    const todayStr = now.format('YYYY-MM-DD')

    let hasChanges = false
    let overdueFound = false
    let newAlerted: string[] = []

    const updated = state.todos.map(t => {
      if (t.status !== 'pending') return t

      if (t.deadline) {
        const deadlineDate = dayjs(t.deadline)
        const dlDateStr = deadlineDate.format('YYYY-MM-DD')

        // 5.3: Deadline is in the future → auto-create on today's list
        if (dlDateStr > todayStr && !t.autoCreatedDate) {
          hasChanges = true
          return { ...t, autoCreatedDate: now.toISOString() }
        }

        // 5.2: Deadline is today & time has passed → show alert
        if (dlDateStr === todayStr && now.isAfter(deadlineDate)) {
          if (!alertedIds.has(t.id)) {
            overdueFound = true
            newAlerted.push(t.id)
          }
        }
      } else {
        // No explicit deadline → defaults to end of originDate
        // If originDate has passed, treat as overdue
        const originDateStr = dayjs(t.originDate).format('YYYY-MM-DD')
        if (originDateStr < todayStr) {
          if (!alertedIds.has(t.id)) {
            overdueFound = true
            newAlerted.push(t.id)
          }
        }
      }

      return t
    })

    // Mark as alerted to avoid repeated popups
    newAlerted.forEach(id => alertedIds.add(id))

    // Build update payload - merge changes into a single set() call
    const payload: Partial<TodoState> = {}
    if (hasChanges) payload.todos = updated
    if (overdueFound) payload.overdueAlert = '有未完成的代办'

    if (Object.keys(payload).length > 0) {
      set(payload)
    }

    if (hasChanges) {
      debouncedSave({ todos: updated, config: state.config })
    }

    // Auto-dismiss alert after 2 seconds
    if (overdueFound) {
      setTimeout(() => {
        set({ overdueAlert: null })
      }, 2000)
    }
  }

  // Run immediately, then every 15 seconds
  check()
  setInterval(check, 15000)
}
