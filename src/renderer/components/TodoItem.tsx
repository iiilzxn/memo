import { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import dayjs from 'dayjs'
import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import type { Todo } from '../types'
import { useTodoStore } from '../stores/useTodoStore'
import DeadlinePicker from './DeadlinePicker'

interface Props {
  todo: Todo
  isReadOnly: boolean
}

export default function TodoItem({ todo, isReadOnly }: Props) {
  const { completeTodo, deleteTodo, deferTodo, editTodo } = useTodoStore()
  const [showDeadlinePicker, setShowDeadlinePicker] = useState(false)
  const [showDeferPicker, setShowDeferPicker] = useState(false)
  const [isEditing, setIsEditing] = useState(false)
  const [editText, setEditText] = useState(todo.content)
  const editInputRef = useRef<HTMLInputElement>(null)

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging
  } = useSortable({ id: todo.id, disabled: isReadOnly || isEditing })

  useEffect(() => {
    if (isEditing && editInputRef.current) {
      editInputRef.current.focus()
      editInputRef.current.select()
    }
  }, [isEditing])

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
    zIndex: isDragging ? 50 : undefined
  }

  const isOverdue = todo.deadline && dayjs(todo.deadline).isBefore(dayjs())
  const deferLabel = todo.deferDate ? `顺延至 ${dayjs(todo.deferDate).format('M/D')}` : null
  const autoLabel = todo.autoCreatedDate ? '自动创建' : null
  const tag = deferLabel || autoLabel

  // Check if this todo was already deferred today
  const today = dayjs().format('YYYY-MM-DD')
  const deferredToday = todo.lastDeferredAt
    ? dayjs(todo.lastDeferredAt).format('YYYY-MM-DD') === today
    : false

  // Defer target dates
  const effectiveDate = todo.deferDate || todo.originDate
  const nextDay = dayjs(effectiveDate).add(1, 'day').format('YYYY-MM-DD')
  const isEffectiveToday = effectiveDate === today

  const handleEditSave = () => {
    const trimmed = editText.trim()
    if (trimmed && trimmed !== todo.content) {
      editTodo(todo.id, trimmed)
    } else {
      setEditText(todo.content)
    }
    setIsEditing(false)
  }

  const handleEditKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleEditSave()
    } else if (e.key === 'Escape') {
      setEditText(todo.content)
      setIsEditing(false)
    }
  }

  const handleDefer = (targetDate: string) => {
    deferTodo(todo.id, targetDate)
    setShowDeferPicker(false)
  }

  return (
    <motion.div
      ref={setNodeRef}
      style={style}
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      className={`group relative flex items-center gap-2 px-3 py-2.5 rounded-lg
                  transition-colors hover:bg-gray-50 dark:hover:bg-gray-800/50
                  ${isReadOnly ? 'opacity-60' : ''}`}
    >
      {/* Drag handle */}
      {!isReadOnly && !isEditing && (
        <button
          {...attributes}
          {...listeners}
          className="no-drag flex-shrink-0 w-5 h-5 flex items-center justify-center
                     text-gray-300 dark:text-gray-600 hover:text-gray-500
                     dark:hover:text-gray-400 cursor-grab active:cursor-grabbing
                     transition-colors"
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
            <circle cx="9" cy="5" r="1.5" />
            <circle cx="15" cy="5" r="1.5" />
            <circle cx="9" cy="12" r="1.5" />
            <circle cx="15" cy="12" r="1.5" />
            <circle cx="9" cy="19" r="1.5" />
            <circle cx="15" cy="19" r="1.5" />
          </svg>
        </button>
      )}

      {/* Content */}
      <div className="flex-1 min-w-0 flex items-center gap-2">
        {isEditing ? (
          <input
            ref={editInputRef}
            type="text"
            value={editText}
            onChange={e => setEditText(e.target.value)}
            onKeyDown={handleEditKeyDown}
            onBlur={handleEditSave}
            className="no-drag flex-1 bg-transparent text-sm text-gray-800 dark:text-gray-200
                       outline-none border-b border-indigo-300 dark:border-indigo-700"
          />
        ) : (
          <span className={`text-sm truncate ${todo.status === 'completed' ? 'line-through text-gray-400 dark:text-gray-600' : 'text-gray-800 dark:text-gray-200'}`}>
            {todo.content}
          </span>
        )}

        {/* Deadline tag */}
        {todo.deadline && (
          <span className={`text-[11px] flex-shrink-0 px-1.5 py-0.5 rounded ${isOverdue ? 'bg-red-100 text-red-500' : 'bg-orange-100 text-orange-500'}`}>
            {dayjs(todo.deadline).format('M/D HH:mm')}
          </span>
        )}

        {/* Auto/defer tag */}
        {tag && (
          <span className="text-[11px] flex-shrink-0 px-1.5 py-0.5 rounded bg-blue-100 text-blue-500">
            {tag}
          </span>
        )}
      </div>

      {/* Action buttons */}
      {!isReadOnly && !isEditing && (
        <div className="no-drag flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
          {/* Edit button */}
          <button
            onClick={() => {
              setEditText(todo.content)
              setIsEditing(true)
            }}
            className="w-6 h-6 flex items-center justify-center rounded
                       text-gray-400 dark:text-gray-500 hover:text-amber-500
                       dark:hover:text-amber-400 hover:bg-amber-50 dark:hover:bg-amber-900/20
                       transition-colors"
            title="编辑"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <polygon points="16 3 21 8 8 21 3 21 3 16 16 3" />
            </svg>
          </button>

          {/* Deadline picker */}
          <button
            onClick={() => setShowDeadlinePicker(!showDeadlinePicker)}
            className="w-6 h-6 flex items-center justify-center rounded
                       text-gray-400 dark:text-gray-500 hover:text-indigo-500
                       dark:hover:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-900/20
                       transition-colors"
            title="设置截止时间"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
              <line x1="16" y1="2" x2="16" y2="6" />
              <line x1="8" y1="2" x2="8" y2="6" />
              <line x1="3" y1="10" x2="21" y2="10" />
            </svg>
          </button>

          {/* Defer button with popup */}
          <div className="relative">
            <button
              onClick={() => {
                if (!deferredToday) setShowDeferPicker(!showDeferPicker)
              }}
              className={`w-6 h-6 flex items-center justify-center rounded
                         transition-colors
                         ${deferredToday
                           ? 'text-gray-200 dark:text-gray-700 cursor-not-allowed'
                           : 'text-gray-400 dark:text-gray-500 hover:text-orange-500 dark:hover:text-orange-400 hover:bg-orange-50 dark:hover:bg-orange-900/20'}`}
              title={deferredToday ? '今日已顺延' : '顺延'}
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <polyline points="13 17 18 12 13 7" />
                <polyline points="6 17 11 12 6 7" />
              </svg>
            </button>

            {/* Defer picker popover */}
            <AnimatePresence>
              {showDeferPicker && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.12 }}
                  className="absolute right-0 top-full mt-1 z-50 bg-white dark:bg-gray-800
                             rounded-lg shadow-xl border border-gray-200 dark:border-gray-700
                             py-1 w-[150px]"
                  onClick={e => e.stopPropagation()}
                >
                  <button
                    onClick={() => handleDefer(nextDay)}
                    className="w-full px-3 py-2 text-left text-sm text-gray-700 dark:text-gray-200
                               hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors
                               flex items-center gap-2"
                  >
                    <span className="text-orange-500">→</span>
                    顺延至下一天
                    <span className="text-[11px] text-gray-400 ml-auto">
                      {dayjs(nextDay).format('M/D')}
                    </span>
                  </button>
                  {!isEffectiveToday && (
                    <button
                      onClick={() => handleDefer(today)}
                      className="w-full px-3 py-2 text-left text-sm text-gray-700 dark:text-gray-200
                                 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors
                                 flex items-center gap-2"
                    >
                      <span className="text-blue-500">↓</span>
                      顺延至今日
                      <span className="text-[11px] text-gray-400 ml-auto">
                        {dayjs(today).format('M/D')}
                      </span>
                    </button>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Delete button */}
          <button
            onClick={() => deleteTodo(todo.id)}
            className="w-6 h-6 flex items-center justify-center rounded
                       text-gray-400 dark:text-gray-500 hover:text-red-500
                       dark:hover:text-red-400 hover:bg-red-50
                       dark:hover:bg-red-900/20 transition-colors"
            title="删除"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <polyline points="3 6 5 6 21 6" />
              <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
            </svg>
          </button>

          {/* Complete button */}
          <button
            onClick={() => completeTodo(todo.id)}
            className="w-6 h-6 flex items-center justify-center rounded
                       text-gray-400 dark:text-gray-500 hover:text-green-500
                       dark:hover:text-green-400 hover:bg-green-50
                       dark:hover:bg-green-900/20 transition-colors"
            title="完成"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
              <polyline points="20 6 9 17 4 12" />
            </svg>
          </button>
        </div>
      )}

      {/* Deadline picker popover */}
      {showDeadlinePicker && !isReadOnly && (
        <DeadlinePicker
          todoId={todo.id}
          currentDeadline={todo.deadline}
          onClose={() => setShowDeadlinePicker(false)}
        />
      )}
    </motion.div>
  )
}
