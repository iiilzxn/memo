import { motion, AnimatePresence } from 'framer-motion'
import dayjs from 'dayjs'
import { useTodoStore } from '../stores/useTodoStore'
import TodoList from './TodoList'
import TimeAxis from './TimeAxis'
import SettingsPanel from './SettingsPanel'

export default function ExpandedMode() {
  const {
    toggleExpanded,
    showTimeAxis,
    toggleTimeAxis,
    showSettings,
    toggleSettings,
    selectedDate,
    selectDate,
    overdueAlert,
    dismissAlert
  } = useTodoStore()

  const today = dayjs().format('YYYY-MM-DD')
  const goToToday = () => selectDate(today)
  const isViewingHistory = selectedDate !== today

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 20 }}
      transition={{ duration: 0.25, ease: 'easeOut' }}
      className="flex flex-col h-full bg-white/95 dark:bg-gray-900/95
                 backdrop-blur-sm border border-gray-200/50 dark:border-gray-700/50
                 rounded-xl shadow-xl shadow-black/5 dark:shadow-black/30
                 overflow-hidden"
    >
      {/* Overdue alert bar */}
      <AnimatePresence>
        {overdueAlert && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="bg-orange-50 dark:bg-orange-900/20 border-b border-orange-100
                       dark:border-orange-800 px-4 py-2 flex items-center justify-between"
          >
            <span className="text-sm text-orange-600 dark:text-orange-400">{overdueAlert}</span>
            <button
              onClick={dismissAlert}
              className="text-orange-400 dark:text-orange-500 hover:text-orange-600
                         dark:hover:text-orange-300 transition-colors"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Top bar */}
      <div className="drag-region flex-shrink-0 flex items-center justify-between
                      px-4 py-2.5 border-b border-gray-100 dark:border-gray-800">
        <div className="flex items-center gap-2">
          {/* Collapse button */}
          <button
            onClick={toggleExpanded}
            className="no-drag w-7 h-7 flex items-center justify-center
                       rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800
                       text-gray-400 dark:text-gray-500
                       hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <polyline points="4 14 10 14 10 20" />
              <polyline points="20 10 14 10 14 4" />
              <line x1="14" y1="10" x2="21" y2="3" />
              <line x1="3" y1="21" x2="10" y2="14" />
            </svg>
          </button>

          {/* Date title */}
          <h2 className="text-sm font-medium text-gray-700 dark:text-gray-200">
            {dayjs(selectedDate).format('M月D日 ddd')}
            {isViewingHistory && (
              <span className="ml-1 text-xs text-gray-400 dark:text-gray-500 font-normal">
                · 历史记录
              </span>
            )}
          </h2>

          {/* Back to today */}
          {isViewingHistory && (
            <button
              onClick={goToToday}
              className="no-drag text-xs text-indigo-500 dark:text-indigo-400
                         hover:text-indigo-600 dark:hover:text-indigo-300 transition-colors"
            >
              回到今天
            </button>
          )}
        </div>

        <div className="flex items-center gap-1 relative">
          {/* Settings button */}
          <button
            onClick={toggleSettings}
            className="no-drag w-7 h-7 flex items-center justify-center
                       rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800
                       text-gray-400 dark:text-gray-500 hover:text-gray-600
                       dark:hover:text-gray-300 transition-colors"
          >
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="3" />
              <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
            </svg>
          </button>

          <span className="text-xs text-gray-400 dark:text-gray-500">MiniMemo</span>

          {/* Close button */}
          <button
            onClick={toggleExpanded}
            className="no-drag w-7 h-7 flex items-center justify-center
                       rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800
                       text-gray-400 dark:text-gray-500 hover:text-gray-600
                       dark:hover:text-gray-300 transition-colors"
            title="关闭面板"
          >
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>

          {/* Settings panel */}
          <AnimatePresence>
            {showSettings && <SettingsPanel />}
          </AnimatePresence>
        </div>
      </div>

      {/* Main body */}
      <div className="flex-1 flex overflow-hidden">
        {/* Time axis toggle arrow + panel */}
        <div className="relative flex">
          {/* Toggle arrow */}
          <button
            onClick={toggleTimeAxis}
            className="no-drag absolute left-0 top-1/2 -translate-y-1/2 z-20
                       w-5 h-12 flex items-center justify-center
                       bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700
                       rounded-r-lg text-gray-400 dark:text-gray-500
                       hover:text-indigo-500 dark:hover:text-indigo-400
                       hover:bg-gray-50 dark:hover:bg-gray-700
                       transition-all shadow-sm"
            style={{ left: showTimeAxis ? 220 : 0 }}
          >
            <svg
              width="12" height="12" viewBox="0 0 24 24"
              fill="none" stroke="currentColor" strokeWidth="2.5"
              style={{
                transform: showTimeAxis ? 'rotate(180deg)' : 'rotate(0deg)',
                transition: 'transform 0.2s'
              }}
            >
              <polyline points="9 18 15 12 9 6" />
            </svg>
          </button>

          {/* Time axis panel */}
          <AnimatePresence>
            {showTimeAxis && (
              <motion.div
                initial={{ width: 0, opacity: 0 }}
                animate={{ width: 220, opacity: 1 }}
                exit={{ width: 0, opacity: 0 }}
                transition={{ duration: 0.25, ease: 'easeInOut' }}
                className="overflow-hidden flex-shrink-0"
              >
                <TimeAxis />
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Todo list area */}
        <div className="flex-1 overflow-hidden p-3">
          {isViewingHistory && (
            <div className="text-xs text-gray-400 dark:text-gray-500 mb-2 px-1">
              只读模式 - 查看历史记录
            </div>
          )}
          <TodoList />
        </div>
      </div>
    </motion.div>
  )
}
