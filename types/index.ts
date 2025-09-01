export interface Entity {
  id: string
  x: number
  y: number
  radius: number
  health: number
  type: 'cell' | 'virus' | 'antibody'
  velocity: { x: number; y: number }
  color: string
  name: string
  description: string
  stats: {
    energy: number
    damage: number
    resistance: number
  }
}

export interface SimulationState {
  entities: Entity[]
  selectedEntity: Entity | null
  isPaused: boolean
  speedMultiplier: number
  isLoading: boolean
  error: string | null
}