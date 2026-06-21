import { useState } from 'react'
import { motion } from 'framer-motion'
import dayjs from 'dayjs'
import { createPortal } from 'react-dom'
import { useTodoStore } from '../stores/useTodoStore'
import DateTimePicker from './DateTimePicker'

interface Props {
  todoId: string
  currentDeadline: string | null
  onClose: () => void
}

export default function DeadlinePicker({ todoId, currentDeadline, onClose }: Props) {
  const { setDeadline } = useTodoStore()
  const [showDateTimePicker, setShowDateTimePicker] = useState(false)
  const [stagedDeadline, setStagedDeadline] = useState<string | null>(currentDeadline)

  const handlePickerChange = (iso: string | null) => {
    setStagedDeadline(iso)
  }

  const handleSave = () => {
    setDeadline(todoId, stagedDeadline)
    onClose()
  }

  const handleQuickSet = (hour: number, minute: number) => {
    const dl = dayjs().hour(hour).minute(minute).second(0)
    if (dl.isBefore(dayjs())) {
      // If time already passed today, set for tomorrow
      setStagedDeadline(dl.add(1, 'day').toISOString())
    } else {
      setStagedDeadline(dl.toISOString())
    }
  }

  const handleRemove = () => {
    setDeadline(todoId, null)
    onClose()
  }

  const label = stagedDeadline
    ? dayjs(stagedDeadline).format('M月D日 HH:mm')
    : '未设置'

  return createPortal(
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[90] flex items-center justify-center"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.95, opacity: 0 }}
        transition={{ duration: 0.15 }}
        className="bg-white dark:bg-gray-800 rounded-xl shadow-2xl
                   border border-gray-200 dark:border-gray-700 p-4 w-[300px]"
        onClick={e => e.stopPropagation()}
      >
        <div className="text-sm font-medium text-gray-700 dark:text-gray-200 mb-3">
          设置截止时间
        </div>

        {/* Current selection display */}
        <button
          onClick={() => setShowDateTimePicker(true)}
          className={`w-full px-3 py-2 text-sm border rounded-lg text-left mb-3 transition-colors
                      ${stagedDeadline
                        ? 'border-indigo-300 dark:border-indigo-700 text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-900/20'
                        : 'border-gray-200 dark:border-gray-600 text-gray-400 dark:text-gray-500'}`}
        >
          {label}
        </button>

        {/* Quick presets */}
        <div className="flex flex-wrap gap-1.5 mb-3">
          {[
            { label: '今天 18:00', h: 18, m: 0 },
            { label: '今天 20:00', h: 20, m: 0 },
            { label: '明天 09:00', h: 9, m: 0, tomorrow: true },
            { label: '明天 12:00', h: 12, m: 0, tomorrow: true }
          ].map(preset => (
            <button
              key={preset.label}
              onClick={() => {
                const base = preset.tomorrow ? dayjs().add(1, 'day') : dayjs()
                setStagedDeadline(base.hour(preset.h).minute(preset.m).second(0).toISOString())
              }}
              className="px-2 py-1 text-[11px] border border-gray-200 dark:border-gray-600
                         rounded-md text-gray-600 dark:text-gray-400
                         hover:border-indigo-300 dark:hover:border-indigo-700
                         hover:text-indigo-500 dark:hover:text-indigo-400
                         transition-colors"
            >
              {preset.label}
            </button>
          ))}
        </div>

        {/* Actions */}
        <div className="flex justify-between pt-3 border-t border-gray-100 dark:border-gray-700">
          <button
            onClick={handleRemove}
            className="text-xs text-gray-400 dark:text-gray-500 hover:text-red-500
                       dark:hover:text-red-400 transition-colors"
          >
            清除截止时间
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
              onClick={handleSave}
              className="px-4 py-1.5 text-xs bg-indigo-500 text-white rounded-lg
                         hover:bg-indigo-600 transition-colors font-medium"
            >
              确定
            </button>
          </div>
        </div>
      </motion.div>

      {/* DateTimePicker sub-dialog */}
      {showDateTimePicker && (
        <DateTimePicker
          value={stagedDeadline || ''}
          onChange={handlePickerChange}
          onClose={() => setShowDateTimePicker(false)}
        />
      )}
    </motion.div>,
    document.body
  )
}
