import { useState, useRef, useEffect } from 'react'
import { motion } from 'framer-motion'
import { useTodoStore } from '../stores/useTodoStore'
import dayjs from 'dayjs'

export default function MiniMode() {
  const { todos, config, completeTodo, toggleExpanded, addTodo, selectDate } = useTodoStore()
  const [quickInput, setQuickInput] = useState(false)
  const [quickText, setQuickText] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)

  const today = dayjs().format('YYYY-MM-DD')
  const maxVisible = Math.max(1, Math.min(5, config.miniTodoCount ?? 1))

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
    .slice(0, maxVisible)

  const noPendingTodos = pendingTodos.length === 0
  const allDone = todos.length > 0 && todos.filter(t => t.status === 'pending').length === 0
  const canAddMore = pendingTodos.length < maxVisible

  // Column layout whenever maxVisible > 1 (even with just 1 item — for the bottom bar)
  const useColumnLayout = !quickInput && maxVisible > 1

  // Notify main process to adjust mini window height
  useEffect(() => {
    const count = Math.max(1, noPendingTodos ? 1 : pendingTodos.length)
    window.electronAPI.setMiniHeight(count)
  }, [pendingTodos.length, noPendingTodos])

  // Focus input when quick add opens
  useEffect(() => {
    if (quickInput && inputRef.current) {
      inputRef.current.focus()
    }
  }, [quickInput])

  const handleComplete = (e: React.MouseEvent, id: string) => {
    e.stopPropagation()
    completeTodo(id)
  }

  const handleExpand = (e: React.MouseEvent) => {
    e.stopPropagation()
    selectDate(today)
    toggleExpanded()
  }

  const handleQuickAdd = () => {
    const text = quickText.trim()
    if (text) {
      addTodo(text)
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

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ duration: 0.2 }}
      className={`drag-region relative flex h-full px-3
                 bg-white/85 dark:bg-gray-900/90 backdrop-blur-sm
                 border border-gray-200/50 dark:border-gray-700/50
                 rounded-xl shadow-lg shadow-black/5 dark:shadow-black/30
                 ${useColumnLayout ? 'flex-col py-1' : 'items-center'}`}
    >
      {useColumnLayout ? (
        /* ======== Column layout (maxVisible > 1) ======== */
        <>
          {/* Content — vertically centered */}
          <div className="flex-1 flex flex-col justify-center min-w-0 gap-0.5">
            {noPendingTodos ? (
              <span className="text-gray-400 dark:text-gray-500 text-xs text-center">
                {allDone ? '全部完成 🎉' : '暂无待办'}
              </span>
            ) : (
              pendingTodos.map(todo => (
                <div key={todo.id}
                     className="flex items-center gap-1.5 min-w-0">
                  <span className="text-gray-800 dark:text-gray-200 text-xs truncate flex-1">
                    {todo.content}
                  </span>
                  {todo.deadline && (
                    <span className="text-[10px] text-orange-500 flex-shrink-0">
                      {dayjs(todo.deadline).format('MM/DD HH:mm')}
                    </span>
                  )}
                  {/* ✓ on the right, always visible, same style as single mode */}
                  <button
                    onClick={e => handleComplete(e, todo.id)}
                    className="no-drag w-5 h-5 flex items-center justify-center flex-shrink-0
                               rounded-full bg-gray-100 dark:bg-gray-800
                               hover:bg-gray-200 dark:hover:bg-gray-700
                               text-gray-400 dark:text-gray-500
                               hover:text-gray-600 dark:hover:text-gray-300
                               transition-all active:scale-90"
                  >
                    <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                  </button>
                </div>
              ))
            )}
          </div>

          {/* Bottom bar: + centered (if can add), expand always on right */}
          {canAddMore ? (
            <div className="flex items-center flex-shrink-0">
              <div className="flex-1 flex justify-center">
                <button
                  onClick={handleOpenQuickInput}
                  className="no-drag w-5 h-5 flex items-center justify-center
                             rounded-full bg-indigo-100 hover:bg-indigo-200
                             text-indigo-500 transition-colors active:scale-90"
                >
                  <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                    <line x1="12" y1="5" x2="12" y2="19" />
                    <line x1="5" y1="12" x2="19" y2="12" />
                  </svg>
                </button>
              </div>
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
          ) : (
            <div className="flex items-center justify-end flex-shrink-0">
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
          )}
        </>
      ) : quickInput ? (
        /* ======== Quick add input ======== */
        <>
          <input
            ref={inputRef}
            type="text"
            value={quickText}
            onChange={e => setQuickText(e.target.value)}
            onKeyDown={handleQuickKeyDown}
            onBlur={() => {
              if (!quickText.trim()) setQuickInput(false)
            }}
            placeholder="输入待办，回车添加..."
            className="no-drag flex-1 bg-transparent text-sm text-gray-800
                       dark:text-gray-200 placeholder-gray-400 dark:placeholder-gray-500
                       outline-none"
          />
          <button
            onClick={handleExpand}
            className="no-drag w-7 h-7 flex items-center justify-center flex-shrink-0 ml-1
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
        </>
      ) : noPendingTodos ? (
        /* ======== Empty state — text centered, buttons right ======== */
        <>
          <div className="flex-1" />
          <span className="text-gray-400 dark:text-gray-500 text-sm flex-shrink-0">
            {allDone ? '全部完成 🎉' : '暂无待办'}
          </span>
          <div className="flex-1 flex items-center justify-end gap-1">
            <button
              onClick={handleOpenQuickInput}
              className="no-drag w-6 h-6 flex items-center justify-center
                         rounded-full bg-indigo-100 hover:bg-indigo-200
                         text-indigo-500 transition-colors active:scale-90"
            >
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <line x1="12" y1="5" x2="12" y2="19" />
                <line x1="5" y1="12" x2="19" y2="12" />
              </svg>
            </button>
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
        </>
      ) : (
        /* ======== Single todo — text left, buttons right ======== */
        <>
          <div className="flex-1 flex items-center gap-2 min-w-0">
            <span className="text-gray-800 dark:text-gray-200 text-sm truncate">
              {pendingTodos[0].content}
            </span>
            {pendingTodos[0].deadline && (
              <span className="text-xs text-orange-500 flex-shrink-0">
                {dayjs(pendingTodos[0].deadline).format('MM/DD HH:mm')}
              </span>
            )}
          </div>
          <div className="flex items-center gap-1 flex-shrink-0 ml-2">
            <button
              onClick={e => handleComplete(e, pendingTodos[0].id)}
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
        </>
      )}
    </motion.div>
  )
}
