import { getOverdueCount } from '../stores/useTodoStore'
import { useTodoStore } from '../stores/useTodoStore'

export default function OverdueBadge() {
  const todos = useTodoStore(s => s.todos)
  const count = getOverdueCount(todos)

  if (count <= 0) return null

  const display = count >= 100 ? '99+' : String(count)

  return (
    <div className="no-drag absolute top-0.5 left-0.5 z-10
                    min-w-[20px] h-5 px-1.5
                    flex items-center justify-center
                    bg-red-500 rounded-full
                    text-white text-[11px] font-bold
                    shadow-md shadow-red-500/30
                    animate-scale-in">
      {display}
    </div>
  )
}
