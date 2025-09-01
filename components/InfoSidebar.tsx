'use client'

import { motion, AnimatePresence } from 'framer-motion'
import { useSimulationStore } from '@/lib/store'

export default function InfoSidebar() {
  const { selectedEntity, isPaused, togglePause, speedMultiplier, setSpeedMultiplier } = useSimulationStore()
  
  return (
    <div className="h-full bg-black/50 border-l border-bio-green/30 p-6 overflow-y-auto">
      <div className="space-y-6">
        <div>
          <h2 className="text-bio-green font-mono text-xl mb-4 tracking-wider">
            SYSTEM STATUS
          </h2>
          
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-bio-green/70 text-sm">Simulation</span>
              <button
                onClick={togglePause}
                className="px-3 py-1 border border-bio-green text-bio-green hover:bg-bio-green hover:text-black transition-colors text-xs font-mono"
              >
                {isPaused ? 'RESUME' : 'PAUSE'}
              </button>
            </div>
            
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-bio-green/70 text-sm">Speed</span>
                <span className="text-bio-purple font-mono text-sm">{speedMultiplier.toFixed(1)}x</span>
              </div>
              <input
                type="range"
                min="0.1"
                max="3"
                step="0.1"
                value={speedMultiplier}
                onChange={(e) => setSpeedMultiplier(parseFloat(e.target.value))}
                className="w-full h-2 bg-bio-dark rounded-lg appearance-none cursor-pointer slider"
                style={{
                  background: `linear-gradient(to right, #00ff41 0%, #00ff41 ${(speedMultiplier / 3) * 100}%, #1a1a1a ${(speedMultiplier / 3) * 100}%, #1a1a1a 100%)`
                }}
              />
            </div>
          </div>
        </div>
        
        <div className="h-px bg-bio-green/20" />
        
        <AnimatePresence mode="wait">
          {selectedEntity ? (
            <motion.div
              key={selectedEntity.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-4"
            >
              <h3 className="text-bio-purple font-mono text-lg tracking-wider">
                ENTITY DATA
              </h3>
              
              <div className="space-y-3 text-sm">
                <div className="grid grid-cols-2 gap-2">
                  <span className="text-bio-green/70">ID:</span>
                  <span className="text-bio-green font-mono">{selectedEntity.id}</span>
                </div>
                
                <div className="grid grid-cols-2 gap-2">
                  <span className="text-bio-green/70">Type:</span>
                  <span className="text-bio-purple font-mono uppercase">{selectedEntity.type}</span>
                </div>
                
                <div className="grid grid-cols-2 gap-2">
                  <span className="text-bio-green/70">Name:</span>
                  <span className="text-bio-green font-mono">{selectedEntity.name}</span>
                </div>
                
                <div className="grid grid-cols-2 gap-2">
                  <span className="text-bio-green/70">Health:</span>
                  <div className="flex items-center gap-2">
                    <div className="flex-1 h-2 bg-bio-dark rounded overflow-hidden">
                      <motion.div
                        className="h-full bg-bio-green"
                        initial={{ width: 0 }}
                        animate={{ width: `${selectedEntity.health}%` }}
                        transition={{ duration: 0.5 }}
                      />
                    </div>
                    <span className="text-bio-green font-mono text-xs">
                      {Math.round(selectedEntity.health)}%
                    </span>
                  </div>
                </div>
                
                <div className="pt-2">
                  <p className="text-bio-green/70 text-xs mb-2">Description:</p>
                  <p className="text-bio-green/50 text-xs leading-relaxed">
                    {selectedEntity.description}
                  </p>
                </div>
                
                <div className="pt-2 space-y-2">
                  <h4 className="text-bio-purple text-xs font-mono tracking-wider">STATS</h4>
                  
                  <div className="space-y-2">
                    <div className="flex justify-between items-center">
                      <span className="text-bio-green/70 text-xs">Energy</span>
                      <div className="flex items-center gap-2">
                        <div className="w-24 h-1 bg-bio-dark rounded overflow-hidden">
                          <div 
                            className="h-full bg-bio-green"
                            style={{ width: `${selectedEntity.stats.energy}%` }}
                          />
                        </div>
                        <span className="text-bio-green font-mono text-xs">
                          {selectedEntity.stats.energy}
                        </span>
                      </div>
                    </div>
                    
                    <div className="flex justify-between items-center">
                      <span className="text-bio-green/70 text-xs">Damage</span>
                      <div className="flex items-center gap-2">
                        <div className="w-24 h-1 bg-bio-dark rounded overflow-hidden">
                          <div 
                            className="h-full bg-bio-purple"
                            style={{ width: `${selectedEntity.stats.damage * 2}%` }}
                          />
                        </div>
                        <span className="text-bio-purple font-mono text-xs">
                          {selectedEntity.stats.damage}
                        </span>
                      </div>
                    </div>
                    
                    <div className="flex justify-between items-center">
                      <span className="text-bio-green/70 text-xs">Resistance</span>
                      <div className="flex items-center gap-2">
                        <div className="w-24 h-1 bg-bio-dark rounded overflow-hidden">
                          <div 
                            className="h-full bg-cyan-400"
                            style={{ width: `${selectedEntity.stats.resistance}%` }}
                          />
                        </div>
                        <span className="text-cyan-400 font-mono text-xs">
                          {selectedEntity.stats.resistance}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          ) : (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-center py-8"
            >
              <p className="text-bio-green/50 text-sm font-mono">
                SELECT AN ENTITY TO VIEW DATA
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}