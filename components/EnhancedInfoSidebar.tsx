'use client'

import { motion, AnimatePresence } from 'framer-motion'
import { useSimulationStore } from '@/lib/store'
import { useState, useEffect } from 'react'

export default function EnhancedInfoSidebar() {
  const { selectedEntity, isPaused, togglePause, speedMultiplier, setSpeedMultiplier } = useSimulationStore()
  const [dataStreams, setDataStreams] = useState<number[]>([])
  
  useEffect(() => {
    const interval = setInterval(() => {
      setDataStreams(prev => {
        const newStreams = [...prev, Math.random()]
        return newStreams.slice(-10)
      })
    }, 500)
    
    return () => clearInterval(interval)
  }, [])
  
  return (
    <div className="h-full glass-panel p-6 overflow-y-auto relative">
      {/* Background data streams */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {dataStreams.map((stream, i) => (
          <div
            key={i}
            className="absolute w-px h-20 data-stream"
            style={{
              left: `${stream * 100}%`,
              animationDelay: `${i * 0.1}s`
            }}
          />
        ))}
      </div>
      
      <div className="relative space-y-6">
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5 }}
        >
          <h2 className="text-bio-green font-bold text-2xl mb-4 tracking-wider neon-text">
            SYSTEM STATUS
          </h2>
          
          <div className="space-y-4">
            <div className="glass-panel p-4 rounded-lg">
              <div className="flex items-center justify-between mb-3">
                <span className="text-bio-green/70 text-sm uppercase tracking-wider">Simulation</span>
                <button
                  onClick={togglePause}
                  className="cyber-button rounded"
                >
                  {isPaused ? 'RESUME' : 'PAUSE'}
                </button>
              </div>
              
              <div className="flex items-center gap-2 text-xs">
                <div className={`w-2 h-2 rounded-full ${isPaused ? 'bg-yellow-500' : 'bg-bio-green'} ${!isPaused && 'animate-pulse'}`} />
                <span className="text-bio-green/70">
                  {isPaused ? 'PAUSED' : 'RUNNING'}
                </span>
              </div>
            </div>
            
            <div className="glass-panel p-4 rounded-lg">
              <div className="flex items-center justify-between mb-3">
                <span className="text-bio-green/70 text-sm uppercase tracking-wider">Speed Control</span>
                <span className="text-bio-purple font-bold text-lg neon-text-purple">
                  {speedMultiplier.toFixed(1)}x
                </span>
              </div>
              
              <input
                type="range"
                min="0.1"
                max="3"
                step="0.1"
                value={speedMultiplier}
                onChange={(e) => setSpeedMultiplier(parseFloat(e.target.value))}
                className="w-full"
              />
              
              <div className="flex justify-between text-xs mt-2 text-bio-green/50">
                <span>0.1x</span>
                <span>1.5x</span>
                <span>3.0x</span>
              </div>
            </div>
          </div>
        </motion.div>
        
        <div className="h-px bg-gradient-to-r from-transparent via-bio-green/30 to-transparent" />
        
        <AnimatePresence mode="wait">
          {selectedEntity ? (
            <motion.div
              key={selectedEntity.id}
              initial={{ opacity: 0, y: 20, filter: 'blur(10px)' }}
              animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
              exit={{ opacity: 0, y: -20, filter: 'blur(10px)' }}
              transition={{ duration: 0.3 }}
              className="space-y-4"
            >
              <h3 className="text-bio-purple font-bold text-xl tracking-wider neon-text-purple flex items-center gap-2">
                <span className="w-2 h-2 bg-bio-purple rounded-full animate-pulse" />
                ENTITY DATA
              </h3>
              
              <div className="glass-panel p-4 rounded-lg space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <span className="text-bio-green/50 text-xs uppercase">Identifier</span>
                    <p className="text-bio-green font-mono text-sm mt-1">{selectedEntity.id}</p>
                  </div>
                  
                  <div>
                    <span className="text-bio-green/50 text-xs uppercase">Classification</span>
                    <p className="text-bio-purple font-mono text-sm mt-1 uppercase neon-text-purple">
                      {selectedEntity.type}
                    </p>
                  </div>
                </div>
                
                <div>
                  <span className="text-bio-green/50 text-xs uppercase">Designation</span>
                  <p className="text-bio-green font-bold text-lg mt-1 neon-text">
                    {selectedEntity.name}
                  </p>
                </div>
                
                <div>
                  <span className="text-bio-green/50 text-xs uppercase mb-2 block">Vitality</span>
                  <div className="relative h-8 bg-black/50 rounded-full overflow-hidden">
                    <motion.div
                      className="absolute inset-y-0 left-0 bg-gradient-to-r from-bio-green via-bio-cyan to-bio-green"
                      initial={{ width: 0 }}
                      animate={{ width: `${selectedEntity.health}%` }}
                      transition={{ duration: 0.8, ease: "easeOut" }}
                      style={{
                        boxShadow: '0 0 20px rgba(0, 255, 65, 0.5)',
                      }}
                    />
                    <div className="absolute inset-0 flex items-center justify-center">
                      <span className="text-white font-bold text-sm">
                        {Math.round(selectedEntity.health)}%
                      </span>
                    </div>
                  </div>
                </div>
                
                <div className="pt-2">
                  <span className="text-bio-green/50 text-xs uppercase">Analysis</span>
                  <p className="text-bio-green/70 text-sm mt-2 leading-relaxed">
                    {selectedEntity.description}
                  </p>
                </div>
              </div>
              
              <div className="glass-panel p-4 rounded-lg">
                <h4 className="text-bio-purple text-sm font-bold mb-3 uppercase tracking-wider">
                  Performance Metrics
                </h4>
                
                <div className="space-y-3">
                  <div>
                    <div className="flex justify-between items-center mb-1">
                      <span className="text-bio-green/70 text-xs uppercase">Energy</span>
                      <span className="text-bio-green font-mono text-sm font-bold">
                        {selectedEntity.stats.energy}
                      </span>
                    </div>
                    <div className="h-2 bg-black/50 rounded-full overflow-hidden">
                      <motion.div 
                        className="h-full bg-gradient-to-r from-green-500 to-bio-green"
                        initial={{ width: 0 }}
                        animate={{ width: `${selectedEntity.stats.energy}%` }}
                        transition={{ duration: 0.5, delay: 0.1 }}
                        style={{
                          boxShadow: '0 0 10px rgba(0, 255, 65, 0.5)',
                        }}
                      />
                    </div>
                  </div>
                  
                  <div>
                    <div className="flex justify-between items-center mb-1">
                      <span className="text-bio-green/70 text-xs uppercase">Damage</span>
                      <span className="text-bio-purple font-mono text-sm font-bold">
                        {selectedEntity.stats.damage}
                      </span>
                    </div>
                    <div className="h-2 bg-black/50 rounded-full overflow-hidden">
                      <motion.div 
                        className="h-full bg-gradient-to-r from-purple-500 to-bio-purple"
                        initial={{ width: 0 }}
                        animate={{ width: `${selectedEntity.stats.damage * 2}%` }}
                        transition={{ duration: 0.5, delay: 0.2 }}
                        style={{
                          boxShadow: '0 0 10px rgba(189, 0, 255, 0.5)',
                        }}
                      />
                    </div>
                  </div>
                  
                  <div>
                    <div className="flex justify-between items-center mb-1">
                      <span className="text-bio-green/70 text-xs uppercase">Resistance</span>
                      <span className="text-cyan-400 font-mono text-sm font-bold">
                        {selectedEntity.stats.resistance}
                      </span>
                    </div>
                    <div className="h-2 bg-black/50 rounded-full overflow-hidden">
                      <motion.div 
                        className="h-full bg-gradient-to-r from-cyan-500 to-cyan-400"
                        initial={{ width: 0 }}
                        animate={{ width: `${selectedEntity.stats.resistance}%` }}
                        transition={{ duration: 0.5, delay: 0.3 }}
                        style={{
                          boxShadow: '0 0 10px rgba(0, 255, 255, 0.5)',
                        }}
                      />
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          ) : (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-center py-12 glass-panel rounded-lg"
            >
              <motion.div
                animate={{ 
                  scale: [1, 1.05, 1],
                  opacity: [0.5, 1, 0.5]
                }}
                transition={{ 
                  duration: 2,
                  repeat: Infinity,
                  ease: "easeInOut"
                }}
                className="mb-4"
              >
                <div className="w-16 h-16 mx-auto border-2 border-bio-green/30 rounded-full flex items-center justify-center">
                  <div className="w-8 h-8 border border-bio-purple/30 rounded-full" />
                </div>
              </motion.div>
              
              <p className="text-bio-green/50 text-sm font-mono uppercase tracking-wider">
                No Entity Selected
              </p>
              <p className="text-bio-green/30 text-xs mt-2">
                Click on an entity to inspect
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}