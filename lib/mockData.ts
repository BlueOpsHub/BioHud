import { Entity } from '@/types'

export const generateMockEntities = (count: number = 8): Entity[] => {
  const types: Entity['type'][] = ['cell', 'virus', 'antibody']
  const colors = {
    cell: '#00ff41',
    virus: '#bd00ff',
    antibody: '#00ffff'
  }
  
  const entities: Entity[] = []
  
  for (let i = 0; i < count; i++) {
    const type = types[Math.floor(Math.random() * types.length)]
    entities.push({
      id: `entity-${i}`,
      x: Math.random() * 800,
      y: Math.random() * 600,
      radius: 20 + Math.random() * 30,
      health: 50 + Math.random() * 50,
      type,
      velocity: {
        x: (Math.random() - 0.5) * 2,
        y: (Math.random() - 0.5) * 2
      },
      color: colors[type],
      name: `${type.charAt(0).toUpperCase() + type.slice(1)}-${i}`,
      description: `A ${type} entity with unique properties`,
      stats: {
        energy: Math.floor(Math.random() * 100),
        damage: Math.floor(Math.random() * 50),
        resistance: Math.floor(Math.random() * 75)
      }
    })
  }
  
  return entities
}

export const mockApiCall = async <T>(data: T, delay: number = 1000): Promise<T> => {
  return new Promise((resolve) => {
    setTimeout(() => resolve(data), delay)
  })
}