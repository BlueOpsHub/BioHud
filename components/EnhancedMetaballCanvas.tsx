'use client'

import { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { Entity } from '@/types'
import { useSimulationStore } from '@/lib/store'

interface MetaballCanvasProps {
  entities: Entity[]
}

interface Particle {
  x: number
  y: number
  vx: number
  vy: number
  life: number
  color: string
}

export default function EnhancedMetaballCanvas({ entities }: MetaballCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const overlayCanvasRef = useRef<HTMLCanvasElement>(null)
  const animationRef = useRef<number>(0)
  const [hoveredEntity, setHoveredEntity] = useState<Entity | null>(null)
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 })
  const particlesRef = useRef<Particle[]>([])
  
  const { selectEntity, isPaused, speedMultiplier } = useSimulationStore()

  useEffect(() => {
    const canvas = canvasRef.current
    const overlayCanvas = overlayCanvasRef.current
    if (!canvas || !overlayCanvas) return
    
    const ctx = canvas.getContext('2d', { alpha: false })
    const overlayCtx = overlayCanvas.getContext('2d')
    if (!ctx || !overlayCtx) return
    
    canvas.width = overlayCanvas.width = canvas.offsetWidth
    canvas.height = overlayCanvas.height = canvas.offsetHeight
    
    let localEntities = entities.map(e => ({
      ...e,
      trail: [] as { x: number; y: number }[]
    }))
    
    const createParticle = (x: number, y: number, color: string) => {
      return {
        x,
        y,
        vx: (Math.random() - 0.5) * 2,
        vy: (Math.random() - 0.5) * 2,
        life: 1,
        color
      }
    }
    
    const drawMetaball = (ctx: CanvasRenderingContext2D, entity: Entity & { trail: { x: number; y: number }[] }) => {
      // Draw trails
      if (entity.trail.length > 1) {
        ctx.strokeStyle = entity.color + '33'
        ctx.lineWidth = entity.radius / 2
        ctx.lineCap = 'round'
        ctx.beginPath()
        
        for (let i = 0; i < entity.trail.length - 1; i++) {
          const alpha = (i / entity.trail.length) * 0.3
          ctx.strokeStyle = entity.color + Math.floor(alpha * 255).toString(16).padStart(2, '0')
          ctx.beginPath()
          ctx.moveTo(entity.trail[i].x, entity.trail[i].y)
          ctx.lineTo(entity.trail[i + 1].x, entity.trail[i + 1].y)
          ctx.stroke()
        }
      }
      
      // Multiple layers for depth
      for (let layer = 3; layer > 0; layer--) {
        const layerRadius = entity.radius * (1 + layer * 0.5)
        const gradient = ctx.createRadialGradient(
          entity.x, entity.y, 0,
          entity.x, entity.y, layerRadius
        )
        
        const alpha = 0.3 / layer
        gradient.addColorStop(0, entity.color + Math.floor(alpha * 255).toString(16).padStart(2, '0'))
        gradient.addColorStop(0.5, entity.color + Math.floor(alpha * 128).toString(16).padStart(2, '0'))
        gradient.addColorStop(1, entity.color + '00')
        
        ctx.fillStyle = gradient
        ctx.beginPath()
        ctx.arc(entity.x, entity.y, layerRadius, 0, Math.PI * 2)
        ctx.fill()
      }
      
      // Core glow
      const coreGradient = ctx.createRadialGradient(
        entity.x, entity.y, 0,
        entity.x, entity.y, entity.radius
      )
      coreGradient.addColorStop(0, entity.color)
      coreGradient.addColorStop(0.3, entity.color + 'cc')
      coreGradient.addColorStop(0.7, entity.color + '66')
      coreGradient.addColorStop(1, entity.color + '00')
      
      ctx.fillStyle = coreGradient
      ctx.beginPath()
      ctx.arc(entity.x, entity.y, entity.radius, 0, Math.PI * 2)
      ctx.fill()
      
      // Inner bright spot
      const innerGradient = ctx.createRadialGradient(
        entity.x - entity.radius / 4, 
        entity.y - entity.radius / 4, 
        0,
        entity.x, entity.y, entity.radius / 2
      )
      innerGradient.addColorStop(0, '#ffffff88')
      innerGradient.addColorStop(1, entity.color + '44')
      
      ctx.fillStyle = innerGradient
      ctx.beginPath()
      ctx.arc(entity.x, entity.y, entity.radius / 2, 0, Math.PI * 2)
      ctx.fill()
    }
    
    const updateParticles = () => {
      particlesRef.current = particlesRef.current.filter(p => {
        p.x += p.vx * speedMultiplier
        p.y += p.vy * speedMultiplier
        p.life -= 0.02 * speedMultiplier
        return p.life > 0
      })
    }
    
    const drawParticles = (ctx: CanvasRenderingContext2D) => {
      particlesRef.current.forEach(p => {
        ctx.globalAlpha = p.life
        ctx.fillStyle = p.color
        ctx.fillRect(p.x - 1, p.y - 1, 2, 2)
      })
      ctx.globalAlpha = 1
    }
    
    const animate = () => {
      // Clear canvases
      ctx.fillStyle = '#000000'
      ctx.fillRect(0, 0, canvas.width, canvas.height)
      overlayCtx.clearRect(0, 0, overlayCanvas.width, overlayCanvas.height)
      
      // Set blend modes
      ctx.globalCompositeOperation = 'screen'
      
      localEntities.forEach((entity) => {
        if (!isPaused) {
          // Update position
          entity.x += entity.velocity.x * speedMultiplier
          entity.y += entity.velocity.y * speedMultiplier
          
          // Bounce off walls
          if (entity.x <= entity.radius || entity.x >= canvas.width - entity.radius) {
            entity.velocity.x *= -1
            // Create particles on collision
            for (let i = 0; i < 5; i++) {
              particlesRef.current.push(createParticle(entity.x, entity.y, entity.color))
            }
          }
          if (entity.y <= entity.radius || entity.y >= canvas.height - entity.radius) {
            entity.velocity.y *= -1
            // Create particles on collision
            for (let i = 0; i < 5; i++) {
              particlesRef.current.push(createParticle(entity.x, entity.y, entity.color))
            }
          }
          
          // Keep in bounds
          entity.x = Math.max(entity.radius, Math.min(canvas.width - entity.radius, entity.x))
          entity.y = Math.max(entity.radius, Math.min(canvas.height - entity.radius, entity.y))
          
          // Update trail
          entity.trail.push({ x: entity.x, y: entity.y })
          if (entity.trail.length > 20) {
            entity.trail.shift()
          }
        }
        
        drawMetaball(ctx, entity)
      })
      
      // Apply metaball effect
      ctx.globalCompositeOperation = 'source-over'
      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height)
      const pixels = imageData.data
      
      for (let i = 0; i < pixels.length; i += 4) {
        const r = pixels[i]
        const g = pixels[i + 1]
        const b = pixels[i + 2]
        const brightness = (r + g + b) / 3
        
        if (brightness > 100) {
          pixels[i] = Math.min(255, r * 1.2)
          pixels[i + 1] = Math.min(255, g * 1.2)
          pixels[i + 2] = Math.min(255, b * 1.2)
        } else if (brightness > 50) {
          const factor = brightness / 50
          pixels[i] = r * factor
          pixels[i + 1] = g * factor
          pixels[i + 2] = b * factor
        }
      }
      
      ctx.putImageData(imageData, 0, 0)
      
      // Update and draw particles
      updateParticles()
      drawParticles(overlayCtx)
      
      // Draw connections between nearby entities
      ctx.globalCompositeOperation = 'screen'
      ctx.strokeStyle = '#00ff4120'
      ctx.lineWidth = 1
      
      for (let i = 0; i < localEntities.length; i++) {
        for (let j = i + 1; j < localEntities.length; j++) {
          const dx = localEntities[i].x - localEntities[j].x
          const dy = localEntities[i].y - localEntities[j].y
          const distance = Math.sqrt(dx * dx + dy * dy)
          
          if (distance < 200) {
            const opacity = (1 - distance / 200) * 0.3
            ctx.strokeStyle = `rgba(0, 255, 65, ${opacity})`
            ctx.beginPath()
            ctx.moveTo(localEntities[i].x, localEntities[i].y)
            ctx.lineTo(localEntities[j].x, localEntities[j].y)
            ctx.stroke()
          }
        }
      }
      
      animationRef.current = requestAnimationFrame(animate)
    }
    
    animate()
    
    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current)
      }
    }
  }, [entities, isPaused, speedMultiplier])
  
  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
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
      
      // Create click effect particles
      for (let i = 0; i < 20; i++) {
        const angle = (Math.PI * 2 * i) / 20
        particlesRef.current.push({
          x: hoveredEntity.x,
          y: hoveredEntity.y,
          vx: Math.cos(angle) * 3,
          vy: Math.sin(angle) * 3,
          life: 1,
          color: hoveredEntity.color
        })
      }
    }
  }
  
  return (
    <div 
      className="relative w-full h-full"
      onMouseMove={handleMouseMove}
      onMouseLeave={() => setHoveredEntity(null)}
      onClick={handleClick}
    >
      <canvas
        ref={canvasRef}
        className="absolute inset-0 w-full h-full"
        style={{ filter: 'blur(0.5px) contrast(1.1)' }}
      />
      <canvas
        ref={overlayCanvasRef}
        className="absolute inset-0 w-full h-full pointer-events-none"
        style={{ mixBlendMode: 'screen' }}
      />
      
      {hoveredEntity && (
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          className="absolute z-10 glass-panel p-3 rounded-lg pointer-events-none"
          style={{
            left: mousePos.x + 15,
            top: mousePos.y - 50,
          }}
        >
          <div className="text-bio-green font-mono">
            <div className="text-sm font-bold neon-text">{hoveredEntity.name}</div>
            <div className="text-xs text-bio-purple mt-1">Type: {hoveredEntity.type}</div>
            <div className="text-xs mt-1 flex items-center gap-2">
              <span>Health:</span>
              <div className="flex-1 h-1 bg-black/50 rounded overflow-hidden">
                <div 
                  className="h-full bg-gradient-to-r from-bio-green to-bio-purple"
                  style={{ width: `${hoveredEntity.health}%` }}
                />
              </div>
              <span>{Math.round(hoveredEntity.health)}%</span>
            </div>
          </div>
        </motion.div>
      )}
    </div>
  )
}