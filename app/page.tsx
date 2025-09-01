'use client'

import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import dynamic from 'next/dynamic'

const ThreeMetaballScene = dynamic(() => import('@/components/ThreeMetaballScene'), {
  ssr: false,
  loading: () => (
    <div className="w-full h-full flex items-center justify-center">
      <div className="text-bio-green font-mono text-sm animate-pulse">Loading 3D Scene...</div>
    </div>
  )
})
import EnhancedInfoSidebar from '@/components/EnhancedInfoSidebar'
import LoadingScreen from '@/components/LoadingScreen'
import ErrorBoundary from '@/components/ErrorBoundary'
import { useSimulationStore } from '@/lib/store'
import { generateMockEntities, mockApiCall } from '@/lib/mockData'
import { useReducedMotion } from '@/hooks/useReducedMotion'

export default function Home() {
  const { entities, setEntities, isLoading, setLoading, error, setError } = useSimulationStore()
  const [mounted, setMounted] = useState(false)
  const [time, setTime] = useState(new Date())
  const prefersReducedMotion = useReducedMotion()

  useEffect(() => {
    setMounted(true)
    loadEntities()
    
    const timer = setInterval(() => {
      setTime(new Date())
    }, 1000)
    
    return () => clearInterval(timer)
  }, [])

  const loadEntities = async () => {
    try {
      setLoading(true)
      setError(null)
      const data = await mockApiCall(generateMockEntities(10), 2000)
      setEntities(data)
    } catch (err) {
      setError('Failed to load entity data')
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  if (!mounted) return null

  if (isLoading) {
    return <LoadingScreen />
  }

  if (error) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center p-8">
        <motion.div 
          className="max-w-md w-full"
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
        >
          <div className="glass-panel p-8 rounded-lg">
            <h2 className="text-red-500 font-bold text-2xl mb-4 neon-text">CONNECTION ERROR</h2>
            <p className="text-red-400/80 text-sm mb-6">{error}</p>
            <button
              onClick={loadEntities}
              className="cyber-button w-full rounded text-bio-green"
            >
              RETRY CONNECTION
            </button>
          </div>
        </motion.div>
      </div>
    )
  }

  return (
    <ErrorBoundary>
      <main className="min-h-screen bg-black overflow-hidden">
        <div className="h-screen flex">
          <motion.div 
            className="flex-1 relative"
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: prefersReducedMotion ? 0 : 0.5 }}
          >
            {/* Animated grid background */}
            <div className="absolute inset-0 grid-pattern opacity-30" />
            
            {/* Floating particles background */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
              {[...Array(20)].map((_, i) => (
                <motion.div
                  key={i}
                  className="absolute w-1 h-1 bg-bio-green/20 rounded-full"
                  initial={{ 
                    x: Math.random() * 100 + '%',
                    y: Math.random() * 100 + '%'
                  }}
                  animate={{
                    y: [null, '-10%'],
                  }}
                  transition={{
                    duration: 20 + Math.random() * 10,
                    repeat: Infinity,
                    delay: Math.random() * 10,
                    ease: 'linear'
                  }}
                />
              ))}
            </div>
            
            {/* Header */}
            <div className="absolute top-0 left-0 right-0 z-10 p-6 flex justify-between items-start">
              <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
              >
                <h1 className="text-bio-green font-black text-4xl tracking-wider mb-2 neon-text">
                  BIOHUD
                </h1>
                <p className="text-bio-green/50 text-xs font-mono uppercase tracking-widest">
                  Entity Monitoring System v2.0
                </p>
                <div className="flex items-center gap-4 mt-2">
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 bg-bio-green rounded-full animate-pulse" />
                    <span className="text-bio-green/70 text-xs">System Active</span>
                  </div>
                  <span className="text-bio-purple/70 text-xs font-mono">
                    {time.toLocaleTimeString()}
                  </span>
                </div>
              </motion.div>
              
              <motion.div 
                className="text-right"
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
              >
                <div className="glass-panel px-4 py-2 rounded-lg mb-2">
                  <p className="text-bio-purple text-sm font-bold neon-text-purple">
                    ENTITIES: {entities.length}
                  </p>
                </div>
                <div className="flex items-center gap-2 justify-end">
                  <span className="text-bio-green/50 text-xs uppercase">Status:</span>
                  <span className="text-bio-green text-xs font-bold uppercase tracking-wider">
                    <AnimatePresence mode="wait">
                      <motion.span
                        key="online"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: [0.5, 1, 0.5] }}
                        transition={{ duration: 2, repeat: Infinity }}
                      >
                        ONLINE
                      </motion.span>
                    </AnimatePresence>
                  </span>
                </div>
              </motion.div>
            </div>
            
            {/* Main arena */}
            <div className="h-full pt-24 pb-8 px-6">
              <motion.div 
                className="h-full cyber-border rounded-lg relative overflow-hidden glass-panel"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.4 }}
              >
                <ThreeMetaballScene entities={entities} />
                
                {/* Corner decorations */}
                <div className="absolute top-2 left-2 w-8 h-8 border-t-2 border-l-2 border-bio-green/50" />
                <div className="absolute top-2 right-2 w-8 h-8 border-t-2 border-r-2 border-bio-green/50" />
                <div className="absolute bottom-2 left-2 w-8 h-8 border-b-2 border-l-2 border-bio-green/50" />
                <div className="absolute bottom-2 right-2 w-8 h-8 border-b-2 border-r-2 border-bio-green/50" />
              </motion.div>
            </div>
          </motion.div>
          
          {/* Sidebar */}
          <motion.div 
            className="w-[450px] border-l border-bio-green/20"
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: prefersReducedMotion ? 0 : 0.5, delay: 0.2 }}
          >
            <EnhancedInfoSidebar />
          </motion.div>
        </div>
        
        {/* Bottom HUD */}
        <motion.div 
          className="fixed bottom-0 left-0 right-0 p-4 pointer-events-none"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
        >
          <div className="max-w-screen-xl mx-auto flex justify-between items-end">
            <div className="glass-panel px-4 py-2 rounded pointer-events-auto">
              <p className="text-bio-green/70 text-xs font-mono uppercase tracking-wider">
                Click entities to inspect • Hover for quick stats
              </p>
              {prefersReducedMotion && (
                <p className="text-bio-purple/50 text-xs mt-1">Reduced motion enabled</p>
              )}
            </div>
            
            <div className="flex gap-2">
              {['SYS', 'NET', 'CPU', 'MEM'].map((label, i) => (
                <div key={label} className="glass-panel px-3 py-1 rounded">
                  <span className="text-bio-green/50 text-xs font-mono">{label}:</span>
                  <motion.span 
                    className="text-bio-green text-xs font-mono ml-1"
                    animate={{ opacity: [0.5, 1, 0.5] }}
                    transition={{ duration: 2, delay: i * 0.2, repeat: Infinity }}
                  >
                    {Math.floor(Math.random() * 100)}%
                  </motion.span>
                </div>
              ))}
            </div>
          </div>
        </motion.div>
      </main>
    </ErrorBoundary>
  )
}