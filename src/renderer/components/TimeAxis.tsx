import { useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import dayjs from 'dayjs'
import { useTodoStore, getDatesWithTodos, getDateSummary } from '../stores/useTodoStore'

export default function TimeAxis() {
  const { todos, selectedDate, selectDate } = useTodoStore()
  const [jumpDate, setJumpDate] = useState('')

  const datesWithTodos = useMemo(() => getDatesWithTodos(todos), [todos])
  const today = dayjs().format('YYYY-MM-DD')

  const allDates = useMemo(() => {
    const set = new Set(datesWithTodos)
    set.add(today)
    return Array.from(set).sort((a, b) => b.localeCompare(a))
  }, [datesWithTodos, today])

  const handleJumpToDate = () => {
    if (jumpDate) {
      const formatted = dayjs(jumpDate).format('YYYY-MM-DD')
      selectDate(formatted)
      setJumpDate('')
    }
  }

  return (
    <div className="flex flex-col h-full w-[220px] bg-gray-50/80 dark:bg-gray-800/50
                    border-r border-gray-100 dark:border-gray-700">
      {/* Header */}
      <div className="flex-shrink-0 px-3 py-3 border-b border-gray-100 dark:border-gray-700">
        <div className="text-xs font-medium text-gray-600 dark:text-gray-300 mb-2">时间轴</div>

        {/* Date jumper */}
        <div className="flex gap-1">
          <input
            type="date"
            value={jumpDate}
            onChange={e => setJumpDate(e.target.value)}
            className="flex-1 px-2 py-1 text-[11px] border border-gray-200 dark:border-gray-600
                       rounded-md bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-200
                       focus:outline-none focus:ring-1 focus:ring-indigo-400"
          />
          <button
            onClick={handleJumpToDate}
            disabled={!jumpDate}
            className="px-2 py-1 text-[11px] bg-indigo-100 dark:bg-indigo-900/40
                       text-indigo-600 dark:text-indigo-400 rounded-md
                       hover:bg-indigo-200 dark:hover:bg-indigo-900/60
                       disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
          >
            跳转
          </button>
        </div>
      </div>

      {/* Date list */}
      <div className="flex-1 overflow-y-auto">
        {allDates.map(date => {
          const summary = getDateSummary(todos, date)
          const isToday = date === today
          const isSelected = date === selectedDate
          const d = dayjs(date)

          return (
            <motion.div
              key={date}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              onClick={() => selectDate(date)}
              className={`px-3 py-2.5 cursor-pointer transition-colors
                          border-l-2 hover:bg-white/60 dark:hover:bg-gray-700/40
                          ${isSelected
                            ? 'border-l-indigo-500 bg-white dark:bg-gray-700'
                            : 'border-l-transparent'}`}
            >
              {/* Date label */}
              <div className={`text-xs font-medium ${isToday ? 'text-indigo-600 dark:text-indigo-400' : 'text-gray-700 dark:text-gray-200'}`}>
                {d.format('M月D日')}
                <span className="ml-1 text-[10px] text-gray-400 dark:text-gray-500">
                  {d.format('ddd')}
                </span>
                {isToday && (
                  <span className="ml-1 text-[10px] text-indigo-400 dark:text-indigo-300">· 今天</span>
                )}
              </div>

              {/* Stats */}
              <div className="flex gap-2 mt-1">
                {summary.completed > 0 && (
                  <span className="text-[11px] text-green-500 dark:text-green-400">
                    ✓ {summary.completed}
                  </span>
                )}
                {summary.pending > 0 && (
                  <span className="text-[11px] text-red-400 dark:text-red-300">
                    ○ {summary.pending}
                  </span>
                )}
                {summary.deferred > 0 && (
                  <span className="text-[11px] text-orange-400 dark:text-orange-300">
                    → {summary.deferred}
                  </span>
                )}
                {summary.completed === 0 && summary.pending === 0 && summary.deferred === 0 && (
                  <span className="text-[11px] text-gray-300 dark:text-gray-600">-</span>
                )}
              </div>
            </motion.div>
          )
        })}

        {allDates.length === 0 && (
          <div className="flex items-center justify-center h-20 text-xs text-gray-400 dark:text-gray-500">
            暂无记录
          </div>
        )}
      </div>
    </div>
  )
}
