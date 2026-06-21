import { useEffect } from 'react'
import { AnimatePresence } from 'framer-motion'
import { useTodoStore } from './stores/useTodoStore'
import MiniMode from './components/MiniMode'
import ExpandedMode from './components/ExpandedMode'

export default function App() {
  const { isExpanded, init } = useTodoStore()

  useEffect(() => {
    init()
  }, [init])

  return (
    <div className="w-full h-screen overflow-hidden rounded-xl">
      <AnimatePresence mode="wait">
        {isExpanded ? (
          <ExpandedMode key="expanded" />
        ) : (
          <MiniMode key="mini" />
        )}
      </AnimatePresence>
    </div>
  )
}
