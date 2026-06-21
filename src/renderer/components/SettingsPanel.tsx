import { motion } from 'framer-motion'
import { useTodoStore } from '../stores/useTodoStore'
import type { ThemeMode } from '../types'

const themes: { key: ThemeMode; label: string }[] = [
  { key: 'system', label: '跟随系统' },
  { key: 'light', label: '浅色' },
  { key: 'dark', label: '深色' }
]

export default function SettingsPanel() {
  const { config, setTheme, toggleSettings } = useTodoStore()
  const currentTheme = config.theme ?? 'system'

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ duration: 0.15 }}
      className="absolute top-10 right-4 z-50 bg-white dark:bg-gray-800
                 rounded-xl shadow-xl border border-gray-200 dark:border-gray-700
                 p-4 w-[220px]"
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
      <div className="flex gap-1 bg-gray-100 dark:bg-gray-700 rounded-lg p-0.5">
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
    </motion.div>
  )
}
