'use client'

import { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { Entity } from '@/types'
import { useSimulationStore } from '@/lib/store'

interface MetaballCanvasProps {
  entities: Entity[]
}

export default function MetaballCanvas({ entities }: MetaballCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const animationRef = useRef<number>(0)
  const [hoveredEntity, setHoveredEntity] = useState<Entity | null>(null)
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 })
  
  const { selectEntity, isPaused, speedMultiplier } = useSimulationStore()

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    
    canvas.width = canvas.offsetWidth
    canvas.height = canvas.offsetHeight
    
    let localEntities = [...entities]
    
    const drawMetaball = (entity: Entity) => {
      const gradient = ctx.createRadialGradient(
        entity.x, entity.y, 0,
        entity.x, entity.y, entity.radius * 1.5
      )
      
      gradient.addColorStop(0, entity.color + 'ff')
      gradient.addColorStop(0.5, entity.color + '88')
      gradient.addColorStop(1, entity.color + '00')
      
      ctx.fillStyle = gradient
      ctx.beginPath()
      ctx.arc(entity.x, entity.y, entity.radius * 1.5, 0, Math.PI * 2)
      ctx.fill()
    }
    
    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      
      ctx.globalCompositeOperation = 'screen'
      
      localEntities.forEach((entity) => {
        if (!isPaused) {
          entity.x += entity.velocity.x * speedMultiplier
          entity.y += entity.velocity.y * speedMultiplier
          
          if (entity.x <= entity.radius || entity.x >= canvas.width - entity.radius) {
            entity.velocity.x *= -1
          }
          if (entity.y <= entity.radius || entity.y >= canvas.height - entity.radius) {
            entity.velocity.y *= -1
          }
          
          entity.x = Math.max(entity.radius, Math.min(canvas.width - entity.radius, entity.x))
          entity.y = Math.max(entity.radius, Math.min(canvas.height - entity.radius, entity.y))
        }
        
        drawMetaball(entity)
      })
      
      ctx.globalCompositeOperation = 'source-over'
      
      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height)
      const pixels = imageData.data
      
      for (let i = 0; i < pixels.length; i += 4) {
        const alpha = pixels[i + 3]
        if (alpha > 120) {
          pixels[i + 3] = 255
        } else if (alpha > 60) {
          pixels[i + 3] = alpha * 2
        }
      }
      
      ctx.putImageData(imageData, 0, 0)
      
      animationRef.current = requestAnimationFrame(animate)
    }
    
    animate()
    
    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current)
      }
    }
  }, [entities, isPaused, speedMultiplier])
  
  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current
    if (!canvas) return
    
    const rect = canvas.getBoundingClientRect()
    const x = e.clientX - rect.left
    const y = e.clientY - rect.top
    
    setMousePos({ x: e.clientX, y: e.clientY })
    
    const hovered = entities.find((entity) => {
      const distance = Math.sqrt(
        Math.pow(x - entity.x, 2) + Math.pow(y - entity.y, 2)
      )
      return distance <= entity.radius
    })
    
    setHoveredEntity(hovered || null)
  }
  
  const handleClick = () => {
    if (hoveredEntity) {
      selectEntity(hoveredEntity)
    }
  }
  
  return (
    <div className="relative w-full h-full">
      <canvas
        ref={canvasRef}
        className="w-full h-full cursor-crosshair"
        onMouseMove={handleMouseMove}
        onMouseLeave={() => setHoveredEntity(null)}
        onClick={handleClick}
      />
      
      {hoveredEntity && (
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          className="absolute z-10 bg-black/90 border border-bio-green p-2 rounded pointer-events-none"
          style={{
            left: mousePos.x + 10,
            top: mousePos.y - 40,
          }}
        >
          <div className="text-bio-green text-xs font-mono">
            <div>{hoveredEntity.name}</div>
            <div className="text-bio-purple">HP: {Math.round(hoveredEntity.health)}%</div>
          </div>
        </motion.div>
      )}
    </div>
  )
}