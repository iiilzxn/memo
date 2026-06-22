import { useMemo, useState } from 'react'
import { AnimatePresence } from 'framer-motion'
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent
} from '@dnd-kit/core'
import {
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy
} from '@dnd-kit/sortable'
import dayjs from 'dayjs'
import { useTodoStore } from '../stores/useTodoStore'
import TodoItem from './TodoItem'
import AddTodo from './AddTodo'

type TabKey = 'pending' | 'deferred' | 'completed'

export default function TodoList() {
  const { todos, selectedDate, isReadOnly, reorderTodos, deleteTodo, cancelDefer, undoComplete } = useTodoStore()
  const [activeTab, setActiveTab] = useState<TabKey>('pending')

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  )

  const selected = dayjs(selectedDate).format('YYYY-MM-DD')

  // Pending todos for selected date (includes deferred whose deferDate matches today)
  const dateTodos = useMemo(() => {
    return todos
      .filter(t => {
        const originDate = dayjs(t.originDate).format('YYYY-MM-DD')
        const deferDate = t.deferDate ? dayjs(t.deferDate).format('YYYY-MM-DD') : null
        const autoDate = t.autoCreatedDate ? dayjs(t.autoCreatedDate).format('YYYY-MM-DD') : null

        // Must belong to this date
        const belongs = originDate === selected || deferDate === selected || autoDate === selected
        if (!belongs) return false

        // Include: pending, OR deferred with deferDate matching selected date
        if (t.status === 'pending') return true
        if (t.status === 'deferred' && deferDate === selected) return true

        return false
      })
      .sort((a, b) => {
        if (a.autoCreatedDate && !b.autoCreatedDate) return -1
        if (!a.autoCreatedDate && b.autoCreatedDate) return 1
        if (a.deferDate && !b.deferDate) return -1
        if (!a.deferDate && b.deferDate) return 1
        return a.order - b.order
      })
  }, [todos, selected])

  // Deferred todos: status='deferred' and they haven't "arrived" at their target date yet
  // Show all deferred todos regardless of selected date
  const deferredTodos = useMemo(() => {
    return todos.filter(t => t.status === 'deferred')
  }, [todos])

  // Completed todos for the selected date (by completion date, not origin)
  const completedTodos = useMemo(() => {
    return todos.filter(t => {
      if (t.status !== 'completed') return false
      const completedDate = t.completedAt
        ? dayjs(t.completedAt).format('YYYY-MM-DD')
        : dayjs(t.originDate).format('YYYY-MM-DD')
      return completedDate === selected
    })
  }, [todos, selected])

  const todoIds = useMemo(() => dateTodos.map(t => t.id), [dateTodos])

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event
    if (!over || active.id === over.id) return

    const oldIndex = todoIds.indexOf(active.id as string)
    const newIndex = todoIds.indexOf(over.id as string)
    if (oldIndex !== -1 && newIndex !== -1) {
      reorderTodos(oldIndex, newIndex)
    }
  }

  return (
    <div className="flex flex-col h-full">
      {/* Tab bar */}
      <div className="flex items-center gap-1 mb-3 bg-gray-100 dark:bg-gray-800 rounded-lg p-0.5">
        {([
          ['pending', '待办', dateTodos.length],
          ['deferred', '顺延', deferredTodos.length],
          ['completed', '已完成', completedTodos.length]
        ] as [TabKey, string, number][]).map(([key, label, count]) => (
          <button
            key={key}
            onClick={() => setActiveTab(key)}
            className={`flex-1 py-1.5 text-xs font-medium rounded-md transition-all
              ${activeTab === key
                ? 'bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-200 shadow-sm'
                : 'text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-300'}`}
          >
            {label}
            {count > 0 && (
              <span className={`ml-1 text-[10px] ${
                key === 'completed' ? 'text-green-500' :
                key === 'deferred' ? 'text-orange-400' :
                'text-gray-400 dark:text-gray-500'
              }`}>({count})</span>
            )}
          </button>
        ))}
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto px-1">
        {activeTab === 'pending' ? (
          <>
            {dateTodos.length === 0 ? (
              <div className="flex items-center justify-center h-full text-gray-400 dark:text-gray-500 text-sm">
                暂无待办
              </div>
            ) : (
              <DndContext
                sensors={sensors}
                collisionDetection={closestCenter}
                onDragEnd={handleDragEnd}
              >
                <SortableContext items={todoIds} strategy={verticalListSortingStrategy}>
                  <AnimatePresence>
                    {dateTodos.map(todo => (
                      <TodoItem key={todo.id} todo={todo} isReadOnly={isReadOnly} />
                    ))}
                  </AnimatePresence>
                </SortableContext>
              </DndContext>
            )}
          </>
        ) : activeTab === 'deferred' ? (
          <>
            {deferredTodos.length === 0 ? (
              <div className="flex items-center justify-center h-full text-gray-400 dark:text-gray-500 text-sm">
                暂无顺延任务
              </div>
            ) : (
              <AnimatePresence>
                {deferredTodos.map(todo => (
                  <div
                    key={todo.id}
                    className="group flex items-center gap-2 px-3 py-2.5 text-sm"
                  >
                    {/* Defer indicator */}
                    <span className="text-[11px] text-orange-500 dark:text-orange-400 bg-orange-50
                                   dark:bg-orange-900/20 px-1.5 py-0.5 rounded flex-shrink-0">
                      顺延至 {dayjs(todo.deferDate).format('M/D')}
                    </span>

                    <span className="truncate flex-1 text-gray-800 dark:text-gray-200">
                      {todo.content}
                    </span>

                    {todo.deadline && (
                      <span className="text-[11px] text-gray-400 dark:text-gray-500 flex-shrink-0">
                        {dayjs(todo.deadline).format('M/D HH:mm')}
                      </span>
                    )}

                    {/* Cancel defer button */}
                    <button
                      onClick={() => cancelDefer(todo.id)}
                      className="no-drag flex-shrink-0 px-2 py-0.5 text-[11px] rounded
                                 bg-gray-100 dark:bg-gray-700 text-gray-500 dark:text-gray-400
                                 hover:bg-indigo-100 dark:hover:bg-indigo-900/30
                                 hover:text-indigo-600 dark:hover:text-indigo-400
                                 opacity-0 group-hover:opacity-100 transition-all"
                    >
                      取消顺延
                    </button>

                    {/* Delete button */}
                    <button
                      onClick={() => deleteTodo(todo.id)}
                      className="no-drag w-6 h-6 flex items-center justify-center rounded
                                 text-gray-300 dark:text-gray-600 hover:text-red-500
                                 hover:bg-red-50 dark:hover:bg-red-900/20
                                 opacity-0 group-hover:opacity-100 transition-all flex-shrink-0"
                      title="删除"
                    >
                      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <polyline points="3 6 5 6 21 6" />
                        <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                      </svg>
                    </button>
                  </div>
                ))}
              </AnimatePresence>
            )}
          </>
        ) : (
          <>
            {completedTodos.length === 0 ? (
              <div className="flex items-center justify-center h-full text-gray-400 dark:text-gray-500 text-sm">
                暂无已完成
              </div>
            ) : (
              <AnimatePresence>
                {completedTodos.map(todo => (
                  <div
                    key={todo.id}
                    className="group flex items-center gap-2 px-3 py-2 text-sm text-gray-400 dark:text-gray-500"
                  >
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" className="text-green-400 flex-shrink-0">
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                    <span className="truncate line-through">{todo.content}</span>
                    {todo.deadline && (
                      <span className="text-[11px] text-gray-300 dark:text-gray-600 flex-shrink-0">
                        {dayjs(todo.deadline).format('M/D HH:mm')}
                      </span>
                    )}
                    {todo.completedAt && (
                      <span className="text-[11px] text-gray-300 dark:text-gray-600 flex-shrink-0">
                        完成于 {dayjs(todo.completedAt).format('HH:mm')}
                      </span>
                    )}
                    {/* Undo complete button */}
                    <button
                      onClick={() => undoComplete(todo.id)}
                      className="no-drag flex-shrink-0 w-6 h-6 flex items-center justify-center
                                 rounded text-gray-300 dark:text-gray-600 hover:text-indigo-500
                                 dark:hover:text-indigo-400 hover:bg-indigo-50
                                 dark:hover:bg-indigo-900/20
                                 opacity-0 group-hover:opacity-100 transition-all"
                      title="撤销完成"
                    >
                      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <polyline points="1 4 1 10 7 10" />
                        <path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10" />
                      </svg>
                    </button>
                    {/* Delete button */}
                    <button
                      onClick={() => deleteTodo(todo.id)}
                      className="no-drag flex-shrink-0 ml-auto w-6 h-6 flex items-center justify-center
                                 rounded text-gray-300 dark:text-gray-600 hover:text-red-500
                                 hover:bg-red-50 dark:hover:bg-red-900/20
                                 opacity-0 group-hover:opacity-100 transition-all"
                      title="删除"
                    >
                      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <polyline points="3 6 5 6 21 6" />
                        <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                      </svg>
                    </button>
                  </div>
                ))}
              </AnimatePresence>
            )}
          </>
        )}
      </div>

      {/* Add button — only in pending tab, not read-only */}
      {activeTab === 'pending' && !isReadOnly && (
        <div className="flex-shrink-0 pt-2 px-1">
          <AddTodo
            trigger={
              <button className="no-drag w-full flex items-center justify-center gap-1
                                 py-2 rounded-lg border border-dashed border-gray-300
                                 dark:border-gray-600
                                 text-gray-400 dark:text-gray-500 hover:text-indigo-500
                                 hover:border-indigo-300 dark:hover:border-indigo-600
                                 hover:bg-indigo-50/50 dark:hover:bg-indigo-900/20
                                 transition-all text-sm">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <line x1="12" y1="5" x2="12" y2="19" />
                  <line x1="5" y1="12" x2="19" y2="12" />
                </svg>
                添加待办
              </button>
            }
          />
        </div>
      )}
    </div>
  )
}
