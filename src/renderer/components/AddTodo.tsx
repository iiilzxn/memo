import { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import dayjs from 'dayjs'
import { useTodoStore } from '../stores/useTodoStore'
import DateTimePicker from './DateTimePicker'

interface Props {
  trigger: React.ReactNode
  defaultDeadline?: string
}

export default function AddTodo({ trigger, defaultDeadline }: Props) {
  const [isOpen, setIsOpen] = useState(false)
  const [content, setContent] = useState('')
  const [deadline, setDeadline] = useState<string | null>(defaultDeadline || null)
  const [showPicker, setShowPicker] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (isOpen && inputRef.current) {
      inputRef.current.focus()
    }
  }, [isOpen])

  const handleSubmit = () => {
    const { addTodo } = useTodoStore.getState()
    if (content.trim()) {
      addTodo(content.trim(), deadline || undefined)
      setContent('')
      setDeadline(null)
      setIsOpen(false)
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !showPicker) {
      handleSubmit()
    } else if (e.key === 'Escape') {
      setIsOpen(false)
      setContent('')
      setDeadline(null)
    }
  }

  const deadlineLabel = deadline
    ? dayjs(deadline).format('M月D日 HH:mm')
    : '点击设置（可选）'

  return (
    <>
      <div onClick={() => setIsOpen(true)}>{trigger}</div>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="no-drag fixed inset-0 bg-black/20 dark:bg-black/50
                       flex items-center justify-center z-50"
            onClick={() => { setIsOpen(false); setContent(''); setDeadline(null) }}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              transition={{ duration: 0.15 }}
              className="bg-white dark:bg-gray-800 rounded-xl shadow-2xl p-4 w-[380px]"
              onClick={e => e.stopPropagation()}
            >
              <h3 className="text-sm font-medium text-gray-700 dark:text-gray-200 mb-3">
                新建待办
              </h3>

              <input
                ref={inputRef}
                type="text"
                value={content}
                onChange={e => setContent(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="输入待办内容..."
                className="w-full px-3 py-2 text-sm border border-gray-200 dark:border-gray-600
                           rounded-lg bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-200
                           focus:outline-none focus:ring-2 focus:ring-indigo-400
                           placeholder-gray-400 dark:placeholder-gray-500"
              />

              {/* Deadline */}
              <div className="mt-2 flex items-center gap-2">
                <span className="text-xs text-gray-500 dark:text-gray-400 flex-shrink-0">
                  截止时间
                </span>
                <button
                  onClick={() => setShowPicker(true)}
                  className={`flex-1 px-2 py-1.5 text-xs border rounded-md text-left
                              transition-colors
                              ${deadline
                                ? 'border-indigo-300 dark:border-indigo-700 text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-900/20'
                                : 'border-gray-200 dark:border-gray-600 text-gray-400 dark:text-gray-500 hover:border-gray-300 dark:hover:border-gray-500'}`}
                >
                  {deadlineLabel}
                </button>
                {deadline && (
                  <button
                    onClick={() => setDeadline(null)}
                    className="text-xs text-gray-400 hover:text-red-500 transition-colors flex-shrink-0"
                  >
                    清除
                  </button>
                )}
              </div>

              <div className="mt-4 flex justify-end gap-2">
                <button
                  onClick={() => {
                    setIsOpen(false)
                    setContent('')
                    setDeadline(null)
                  }}
                  className="px-4 py-1.5 text-xs text-gray-500 dark:text-gray-400
                             hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
                >
                  取消
                </button>
                <button
                  onClick={handleSubmit}
                  disabled={!content.trim()}
                  className="px-4 py-1.5 text-xs bg-indigo-500 text-white rounded-lg
                             hover:bg-indigo-600 disabled:opacity-40 disabled:cursor-not-allowed
                             transition-colors"
                >
                  添加
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* DateTimePicker */}
      {showPicker && (
        <DateTimePicker
          value={deadline || ''}
          onChange={(iso) => setDeadline(iso)}
          onClose={() => setShowPicker(false)}
        />
      )}
    </>
  )
}
