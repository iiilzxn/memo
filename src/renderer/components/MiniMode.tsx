import { useState, useRef, useEffect } from 'react'
import { motion } from 'framer-motion'
import { useTodoStore, getOverdueCount } from '../stores/useTodoStore'
import OverdueBadge from './OverdueBadge'
import dayjs from 'dayjs'

export default function MiniMode() {
  const { todos, completeTodo, toggleExpanded, addTodo, selectDate } = useTodoStore()
  const [quickInput, setQuickInput] = useState(false)
  const [quickText, setQuickText] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)

  const today = dayjs().format('YYYY-MM-DD')

  const pendingTodos = todos
    .filter(t => {
      if (t.status !== 'pending') return false
      const originDate = dayjs(t.originDate).format('YYYY-MM-DD')
      const deferDate = t.deferDate ? dayjs(t.deferDate).format('YYYY-MM-DD') : null
      const autoDate = t.autoCreatedDate ? dayjs(t.autoCreatedDate).format('YYYY-MM-DD') : null
      return originDate === today || deferDate === today || autoDate === today
    })
    .sort((a, b) => {
      if (a.autoCreatedDate && !b.autoCreatedDate) return -1
      if (!a.autoCreatedDate && b.autoCreatedDate) return 1
      if (a.deferDate && !b.deferDate) return -1
      if (!a.deferDate && b.deferDate) return 1
      return a.order - b.order
    })

  const hasOverdue = getOverdueCount(todos) > 0
  const noPendingTodos = pendingTodos.length === 0
  const topTodo = pendingTodos[0] || null

  // Focus input when quick add opens
  useEffect(() => {
    if (quickInput && inputRef.current) {
      inputRef.current.focus()
    }
  }, [quickInput])

  const handleComplete = (e: React.MouseEvent) => {
    e.stopPropagation()
    if (topTodo) {
      completeTodo(topTodo.id)
    }
  }

  const handleExpand = (e: React.MouseEvent) => {
    e.stopPropagation()
    selectDate(today) // ensure we're viewing today
    toggleExpanded()
  }

  const handleQuickAdd = () => {
    const text = quickText.trim()
    if (text) {
      addTodo(text) // no deadline
      setQuickText('')
      setQuickInput(false)
    }
  }

  const handleQuickKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleQuickAdd()
    } else if (e.key === 'Escape') {
      setQuickText('')
      setQuickInput(false)
    }
  }

  const handleOpenQuickInput = (e: React.MouseEvent) => {
    e.stopPropagation()
    setQuickInput(true)
  }

  // Count ALL pending todos for "all done" check
  const allDone = todos.length > 0 && todos.filter(t => t.status === 'pending').length === 0

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ duration: 0.2 }}
      className="drag-region relative flex items-center h-full px-3 gap-2
                 bg-white/85 dark:bg-gray-900/90 backdrop-blur-sm
                 border border-gray-200/50 dark:border-gray-700/50
                 rounded-xl shadow-lg shadow-black/5 dark:shadow-black/30"
    >
      {/* Overdue Badge */}
      {hasOverdue && <OverdueBadge />}

      {/* Main content area */}
      <div className="flex-1 flex items-center min-w-0">
        {quickInput ? (
          /* Inline quick add input */
          <input
            ref={inputRef}
            type="text"
            value={quickText}
            onChange={e => setQuickText(e.target.value)}
            onKeyDown={handleQuickKeyDown}
            onBlur={() => {
              if (!quickText.trim()) {
                setQuickInput(false)
              }
            }}
            placeholder="输入待办，回车添加..."
            className="no-drag w-full bg-transparent text-sm text-gray-800
                       dark:text-gray-200 placeholder-gray-400 dark:placeholder-gray-500
                       outline-none"
          />
        ) : noPendingTodos ? (
          /* No todos — show placeholder and quick add button */
          <div className="flex items-center gap-2">
            <span className="text-gray-400 dark:text-gray-500 text-sm">
              {allDone ? '全部完成 🎉' : '暂无待办'}
            </span>
            <button
              onClick={handleOpenQuickInput}
              className="no-drag w-6 h-6 flex items-center justify-center
                         rounded-full bg-indigo-100 hover:bg-indigo-200
                         text-indigo-500 transition-colors"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <line x1="12" y1="5" x2="12" y2="19" />
                <line x1="5" y1="12" x2="19" y2="12" />
              </svg>
            </button>
          </div>
        ) : (
          /* Show top priority todo */
          <div className="flex items-center gap-2 min-w-0 flex-1">
            <span className="text-gray-800 dark:text-gray-200 text-sm truncate">
              {topTodo!.content}
            </span>
            {topTodo!.deadline && (
              <span className="text-xs text-orange-500 flex-shrink-0">
                {dayjs(topTodo!.deadline).format('MM/DD HH:mm')}
              </span>
            )}
          </div>
        )}
      </div>

      {/* Action buttons */}
      <div className="flex items-center gap-1 flex-shrink-0">
        {/* Complete button */}
        {!noPendingTodos && (
          <button
            onClick={handleComplete}
            className="no-drag w-7 h-7 flex items-center justify-center
                       rounded-full bg-gray-100 dark:bg-gray-800
                       hover:bg-gray-200 dark:hover:bg-gray-700
                       text-gray-400 dark:text-gray-500
                       hover:text-gray-600 dark:hover:text-gray-300
                       transition-all active:scale-90"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
              <polyline points="20 6 9 17 4 12" />
            </svg>
          </button>
        )}

        {/* Expand button */}
        <button
          onClick={handleExpand}
          className="no-drag w-7 h-7 flex items-center justify-center
                     rounded-full hover:bg-gray-100 dark:hover:bg-gray-800
                     text-gray-400 dark:text-gray-500
                     hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <polyline points="15 3 21 3 21 9" />
            <polyline points="9 21 3 21 3 15" />
            <line x1="21" y1="3" x2="14" y2="10" />
            <line x1="3" y1="21" x2="10" y2="14" />
          </svg>
        </button>
      </div>
    </motion.div>
  )
}
