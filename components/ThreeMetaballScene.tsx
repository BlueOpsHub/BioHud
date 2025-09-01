'use client'

import { useRef, useMemo, useEffect } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { OrbitControls, PerspectiveCamera, Float, Trail } from '@react-three/drei'
import { 
  EffectComposer, 
  Bloom, 
  ChromaticAberration,
  Scanline,
  Noise,
  Vignette 
} from '@react-three/postprocessing'
import * as THREE from 'three'
import { Entity } from '@/types'
import { useSimulationStore } from '@/lib/store'

// Metaball shader material
const metaballVertexShader = `
  varying vec3 vPosition;
  varying vec3 vNormal;
  
  void main() {
    vPosition = position;
    vNormal = normal;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

const metaballFragmentShader = `
  uniform vec3 uColor;
  uniform float uTime;
  uniform float uGlow;
  
  varying vec3 vPosition;
  varying vec3 vNormal;
  
  void main() {
    vec3 normal = normalize(vNormal);
    vec3 viewDirection = normalize(cameraPosition - vPosition);
    
    // Fresnel effect for rim lighting
    float fresnel = 1.0 - dot(normal, viewDirection);
    fresnel = pow(fresnel, 2.0);
    
    // Animated glow
    float glow = sin(uTime * 2.0) * 0.2 + 0.8;
    
    // Color with glow
    vec3 color = uColor * (0.5 + fresnel * 2.0) * glow;
    
    // Add inner light
    vec3 innerGlow = vec3(1.0, 1.0, 1.0) * fresnel * 0.5;
    color += innerGlow;
    
    gl_FragColor = vec4(color, 0.9);
  }
`

interface MetaballProps {
  entity: Entity
  index: number
}

function Metaball({ entity, index }: MetaballProps) {
  const meshRef = useRef<THREE.Mesh>(null)
  const materialRef = useRef<THREE.ShaderMaterial>(null)
  const { selectEntity, isPaused, speedMultiplier } = useSimulationStore()
  
  const trailPositions = useRef<THREE.Vector3[]>([])
  const velocity = useRef(new THREE.Vector3(
    entity.velocity.x * 0.01,
    entity.velocity.y * 0.01,
    (Math.random() - 0.5) * 0.01
  ))
  
  const material = useMemo(() => {
    const color = new THREE.Color(entity.color)
    return new THREE.ShaderMaterial({
      vertexShader: metaballVertexShader,
      fragmentShader: metaballFragmentShader,
      uniforms: {
        uColor: { value: color },
        uTime: { value: 0 },
        uGlow: { value: 1.0 }
      },
      transparent: true,
      blending: THREE.AdditiveBlending
    })
  }, [entity.color])
  
  useFrame((state, delta) => {
    if (!meshRef.current || !materialRef.current) return
    
    // Update shader time
    materialRef.current.uniforms.uTime.value += delta
    
    if (!isPaused) {
      // Update position
      meshRef.current.position.x += velocity.current.x * speedMultiplier
      meshRef.current.position.y += velocity.current.y * speedMultiplier
      meshRef.current.position.z += velocity.current.z * speedMultiplier
      
      // Boundary bounce
      const boundary = 5
      if (Math.abs(meshRef.current.position.x) > boundary) {
        velocity.current.x *= -1
        meshRef.current.position.x = Math.sign(meshRef.current.position.x) * boundary
      }
      if (Math.abs(meshRef.current.position.y) > boundary) {
        velocity.current.y *= -1
        meshRef.current.position.y = Math.sign(meshRef.current.position.y) * boundary
      }
      if (Math.abs(meshRef.current.position.z) > boundary) {
        velocity.current.z *= -1
        meshRef.current.position.z = Math.sign(meshRef.current.position.z) * boundary
      }
      
      // Organic movement
      const time = state.clock.elapsedTime
      meshRef.current.position.x += Math.sin(time + index) * 0.002
      meshRef.current.position.y += Math.cos(time + index * 1.5) * 0.002
      
      // Pulsing scale
      const pulse = Math.sin(time * 2 + index) * 0.1 + 1
      meshRef.current.scale.setScalar(entity.radius * 0.05 * pulse)
    }
    
    // Rotation for visual interest
    meshRef.current.rotation.x += 0.01
    meshRef.current.rotation.y += 0.01
  })
  
  return (
    <Trail
      width={2}
      length={10}
      color={entity.color}
      attenuation={(t) => t * t}
    >
      <Float
        speed={2}
        rotationIntensity={0.5}
        floatIntensity={0.5}
      >
        <mesh
          ref={meshRef}
          material={material}
          onClick={() => selectEntity(entity)}
          position={[
            (entity.x / 400 - 1) * 5,
            (entity.y / 300 - 1) * 5,
            0
          ]}
        >
          <icosahedronGeometry args={[entity.radius * 0.05, 3]} />
          <shaderMaterial ref={materialRef} attach="material" {...material} />
        </mesh>
      </Float>
    </Trail>
  )
}

// Particle field for ambiance
function ParticleField() {
  const particlesRef = useRef<THREE.Points>(null)
  const particleCount = 500
  
  const [positions, colors] = useMemo(() => {
    const positions = new Float32Array(particleCount * 3)
    const colors = new Float32Array(particleCount * 3)
    
    for (let i = 0; i < particleCount; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 20
      positions[i * 3 + 1] = (Math.random() - 0.5) * 20
      positions[i * 3 + 2] = (Math.random() - 0.5) * 20
      
      const color = new THREE.Color(
        Math.random() > 0.5 ? '#00ff41' : '#bd00ff'
      )
      colors[i * 3] = color.r
      colors[i * 3 + 1] = color.g
      colors[i * 3 + 2] = color.b
    }
    
    return [positions, colors]
  }, [])
  
  useFrame((state) => {
    if (!particlesRef.current) return
    particlesRef.current.rotation.y += 0.0005
    particlesRef.current.rotation.x += 0.0003
  })
  
  return (
    <points ref={particlesRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          args={[positions, 3]}
        />
        <bufferAttribute
          attach="attributes-color"
          args={[colors, 3]}
        />
      </bufferGeometry>
      <pointsMaterial
        size={0.02}
        vertexColors
        transparent
        opacity={0.6}
        blending={THREE.AdditiveBlending}
      />
    </points>
  )
}

// Grid plane
function GridPlane() {
  return (
    <gridHelper
      args={[20, 40, '#00ff41', '#00ff4120']}
      position={[0, -5, 0]}
    />
  )
}

// Connection lines between entities
function ConnectionLines({ entities }: { entities: Entity[] }) {
  const linesRef = useRef<THREE.Group>(null)
  
  useFrame(() => {
    if (!linesRef.current) return
    
    // Clear existing lines
    while (linesRef.current.children.length > 0) {
      linesRef.current.remove(linesRef.current.children[0])
    }
    
    // Create new lines between close entities
    for (let i = 0; i < entities.length; i++) {
      for (let j = i + 1; j < entities.length; j++) {
        const e1 = entities[i]
        const e2 = entities[j]
        
        const p1 = new THREE.Vector3(
          (e1.x / 400 - 1) * 5,
          (e1.y / 300 - 1) * 5,
          0
        )
        const p2 = new THREE.Vector3(
          (e2.x / 400 - 1) * 5,
          (e2.y / 300 - 1) * 5,
          0
        )
        
        const distance = p1.distanceTo(p2)
        
        if (distance < 3) {
          const geometry = new THREE.BufferGeometry().setFromPoints([p1, p2])
          const material = new THREE.LineBasicMaterial({
            color: '#00ff41',
            opacity: (1 - distance / 3) * 0.3,
            transparent: true,
            blending: THREE.AdditiveBlending
          })
          const line = new THREE.Line(geometry, material)
          linesRef.current.add(line)
        }
      }
    }
  })
  
  return <group ref={linesRef} />
}

interface ThreeMetaballSceneProps {
  entities: Entity[]
}

export default function ThreeMetaballScene({ entities }: ThreeMetaballSceneProps) {
  return (
    <div className="w-full h-full">
      <Canvas
        camera={{ position: [0, 0, 10], fov: 75 }}
        gl={{ 
          antialias: true, 
          alpha: true,
          powerPreference: "high-performance"
        }}
      >
        <color attach="background" args={['#000000']} />
        <fog attach="fog" args={['#000000', 10, 30]} />
        
        <ambientLight intensity={0.2} />
        <pointLight position={[10, 10, 10]} intensity={0.5} color="#00ff41" />
        <pointLight position={[-10, -10, -10]} intensity={0.5} color="#bd00ff" />
        
        <ParticleField />
        <GridPlane />
        <ConnectionLines entities={entities} />
        
        {entities.map((entity, index) => (
          <Metaball key={entity.id} entity={entity} index={index} />
        ))}
        
        <OrbitControls
          enablePan={false}
          enableZoom={true}
          maxDistance={20}
          minDistance={5}
          autoRotate
          autoRotateSpeed={0.5}
        />
        
        <EffectComposer>
          <Bloom
            intensity={1.5}
            luminanceThreshold={0.1}
            luminanceSmoothing={0.9}
            radius={0.8}
          />
          <ChromaticAberration
            offset={[0.0005, 0.0005]}
            radialModulation={false}
          />
          <Scanline
            density={1.5}
            opacity={0.03}
          />
          <Noise opacity={0.02} />
          <Vignette
            darkness={0.4}
            offset={0.5}
          />
        </EffectComposer>
      </Canvas>
    </div>
  )
}