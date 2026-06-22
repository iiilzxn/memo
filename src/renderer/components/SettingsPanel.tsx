import { motion } from 'framer-motion'
import { useTodoStore } from '../stores/useTodoStore'
import type { ThemeMode } from '../types'

const themes: { key: ThemeMode; label: string }[] = [
  { key: 'system', label: '跟随系统' },
  { key: 'light', label: '浅色' },
  { key: 'dark', label: '深色' }
]

export default function SettingsPanel() {
  const { config, setTheme, setMiniTodoCount, toggleSettings } = useTodoStore()
  const currentTheme = config.theme ?? 'system'
  const miniTodoCount = config.miniTodoCount ?? 1

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ duration: 0.15 }}
      className="absolute top-10 right-4 z-50 bg-white dark:bg-gray-800
                 rounded-xl shadow-xl border border-gray-200 dark:border-gray-700
                 p-4 w-[240px]"
    >
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-sm font-medium text-gray-700 dark:text-gray-200">设置</h3>
        <button
          onClick={toggleSettings}
          className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </button>
      </div>

      {/* Theme selection */}
      <div className="text-xs text-gray-500 dark:text-gray-400 mb-2">主题</div>
      <div className="flex gap-1 bg-gray-100 dark:bg-gray-700 rounded-lg p-0.5 mb-4">
        {themes.map(({ key, label }) => (
          <button
            key={key}
            onClick={() => setTheme(key)}
            className={`flex-1 py-1.5 text-xs rounded-md transition-all
              ${currentTheme === key
                ? 'bg-white dark:bg-gray-600 text-gray-700 dark:text-gray-200 shadow-sm'
                : 'text-gray-400 hover:text-gray-600 dark:hover:text-gray-300'}`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Mini mode todo count */}
      <div className="text-xs text-gray-500 dark:text-gray-400 mb-2">
        迷你模式待办数量
      </div>
      <div className="flex items-center gap-2">
        <button
          onClick={() => setMiniTodoCount(miniTodoCount - 1)}
          disabled={miniTodoCount <= 1}
          className="no-drag w-7 h-7 flex items-center justify-center rounded-lg
                     border border-gray-200 dark:border-gray-600
                     text-gray-500 dark:text-gray-400
                     hover:bg-gray-100 dark:hover:bg-gray-700
                     disabled:opacity-30 disabled:cursor-not-allowed
                     transition-colors text-sm font-medium"
        >
          −
        </button>
        <div className="flex-1 text-center">
          <span className="text-lg font-semibold text-gray-700 dark:text-gray-200">
            {miniTodoCount}
          </span>
        </div>
        <button
          onClick={() => setMiniTodoCount(miniTodoCount + 1)}
          disabled={miniTodoCount >= 5}
          className="no-drag w-7 h-7 flex items-center justify-center rounded-lg
                     border border-gray-200 dark:border-gray-600
                     text-gray-500 dark:text-gray-400
                     hover:bg-gray-100 dark:hover:bg-gray-700
                     disabled:opacity-30 disabled:cursor-not-allowed
                     transition-colors text-sm font-medium"
        >
          +
        </button>
      </div>
      <div className="text-[10px] text-gray-400 dark:text-gray-500 text-center mt-1">
        范围 1–5，默认 1
      </div>
    </motion.div>
  )
}
