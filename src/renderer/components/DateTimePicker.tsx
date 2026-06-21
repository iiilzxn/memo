import { useState, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { createPortal } from 'react-dom'
import dayjs from 'dayjs'

interface Props {
  value: string               // current ISO datetime string (or empty)
  onChange: (iso: string | null) => void  // called only on confirm
  onClose: () => void
}

const WEEKDAYS = ['一', '二', '三', '四', '五', '六', '日']

export default function DateTimePicker({ value, onChange, onClose }: Props) {
  const initial = value ? dayjs(value) : dayjs().add(1, 'hour').startOf('hour')
  const [viewMonth, setViewMonth] = useState(dayjs(initial).startOf('month'))
  const [selectedDate, setSelectedDate] = useState(dayjs(initial))
  const [selectedHour, setSelectedHour] = useState(initial.hour())
  const [selectedMinute, setSelectedMinute] = useState(initial.minute())

  // Build calendar grid
  const calendarDays = useMemo(() => {
    const start = dayjs(viewMonth).startOf('month').startOf('week') // Sunday start
    const end = dayjs(viewMonth).endOf('month').endOf('week')
    const days: dayjs.Dayjs[] = []
    let d = start
    while (d.isBefore(end) || d.isSame(end, 'day')) {
      days.push(d)
      d = d.add(1, 'day')
    }
    // If first row is all from previous month, drop it
    // Keep all days for simplicity
    return days
  }, [viewMonth])

  const selectedDateStr = selectedDate.format('YYYY-MM-DD')
  const todayStr = dayjs().format('YYYY-MM-DD')

  const isDateDisabled = (d: dayjs.Dayjs) => {
    return d.format('YYYY-MM-DD') < todayStr
  }

  const handleConfirm = () => {
    const result = dayjs(selectedDate)
      .hour(selectedHour)
      .minute(selectedMinute)
      .second(0)
    onChange(result.toISOString())
    onClose()
  }

  const handleClear = () => {
    onChange(null)
    onClose()
  }

  const prevMonth = () => setViewMonth(d => d.subtract(1, 'month'))
  const nextMonth = () => setViewMonth(d => d.add(1, 'month'))

  return createPortal(
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[100] flex items-center justify-center"
        onClick={onClose}
      >
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.9, opacity: 0 }}
          transition={{ duration: 0.15 }}
          className="bg-white dark:bg-gray-800 rounded-xl shadow-2xl
                     border border-gray-200 dark:border-gray-700 p-4 w-[320px]"
          onClick={e => e.stopPropagation()}
        >
          {/* Month navigation */}
          <div className="flex items-center justify-between mb-3">
            <button
              onClick={prevMonth}
              className="w-7 h-7 flex items-center justify-center rounded
                         hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-500
                         dark:text-gray-400 transition-colors"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <polyline points="15 18 9 12 15 6" />
              </svg>
            </button>
            <span className="text-sm font-medium text-gray-700 dark:text-gray-200">
              {viewMonth.format('YYYY年M月')}
            </span>
            <button
              onClick={nextMonth}
              className="w-7 h-7 flex items-center justify-center rounded
                         hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-500
                         dark:text-gray-400 transition-colors"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <polyline points="9 18 15 12 9 6" />
              </svg>
            </button>
          </div>

          {/* Weekday headers */}
          <div className="grid grid-cols-7 mb-1">
            {WEEKDAYS.map(d => (
              <div key={d} className="text-center text-[11px] text-gray-400 dark:text-gray-500 py-1">
                {d}
              </div>
            ))}
          </div>

          {/* Day grid */}
          <div className="grid grid-cols-7 gap-0.5">
            {calendarDays.map((d, i) => {
              const dateStr = d.format('YYYY-MM-DD')
              const isSelected = dateStr === selectedDateStr
              const isToday = dateStr === todayStr
              const isOtherMonth = d.month() !== viewMonth.month()
              const disabled = isDateDisabled(d)

              return (
                <button
                  key={i}
                  disabled={disabled}
                  onClick={() => !disabled && setSelectedDate(d)}
                  className={`w-9 h-9 text-xs rounded-lg flex items-center justify-center
                              transition-colors
                              ${disabled ? 'text-gray-300 dark:text-gray-700 cursor-not-allowed' : ''}
                              ${isSelected
                                ? 'bg-indigo-500 text-white font-medium'
                                : isOtherMonth
                                  ? 'text-gray-300 dark:text-gray-600'
                                  : isToday
                                    ? 'text-indigo-600 dark:text-indigo-400 font-medium hover:bg-indigo-50 dark:hover:bg-indigo-900/20'
                                    : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'}
                              ${!disabled && !isSelected ? 'cursor-pointer' : ''}`}
                >
                  {d.date()}
                </button>
              )
            })}
          </div>

          {/* Time selectors */}
          <div className="flex items-center justify-center gap-2 mt-3 pt-3 border-t border-gray-100 dark:border-gray-700">
            <span className="text-xs text-gray-500 dark:text-gray-400">时间</span>
            <select
              value={selectedHour}
              onChange={e => setSelectedHour(Number(e.target.value))}
              className="px-2 py-1.5 text-xs border border-gray-200 dark:border-gray-600
                         rounded-md bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-200
                         focus:outline-none focus:ring-1 focus:ring-indigo-400"
            >
              {Array.from({ length: 24 }, (_, i) => (
                <option key={i} value={i}>{String(i).padStart(2, '0')}</option>
              ))}
            </select>
            <span className="text-xs text-gray-400">:</span>
            <select
              value={selectedMinute}
              onChange={e => setSelectedMinute(Number(e.target.value))}
              className="px-2 py-1.5 text-xs border border-gray-200 dark:border-gray-600
                         rounded-md bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-200
                         focus:outline-none focus:ring-1 focus:ring-indigo-400"
            >
              {[0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55].map(m => (
                <option key={m} value={m}>{String(m).padStart(2, '0')}</option>
              ))}
            </select>
          </div>

          {/* Preview */}
          <div className="mt-2 text-center text-xs text-gray-500 dark:text-gray-400">
            {selectedDate.format('YYYY年M月D日')} {String(selectedHour).padStart(2, '0')}:{String(selectedMinute).padStart(2, '0')}
          </div>

          {/* Action buttons */}
          <div className="flex items-center justify-between mt-3 pt-3 border-t border-gray-100 dark:border-gray-700">
            <button
              onClick={handleClear}
              className="text-xs text-gray-400 dark:text-gray-500 hover:text-red-500
                         transition-colors"
            >
              清除
            </button>
            <div className="flex gap-2">
              <button
                onClick={onClose}
                className="px-3 py-1.5 text-xs text-gray-500 dark:text-gray-400
                           hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
              >
                取消
              </button>
              <button
                onClick={handleConfirm}
                className="px-4 py-1.5 text-xs bg-indigo-500 text-white rounded-lg
                           hover:bg-indigo-600 transition-colors font-medium"
              >
                确定
              </button>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>,
    document.body
  )
}
