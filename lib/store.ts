import { create } from 'zustand'
import { Entity, SimulationState } from '@/types'

interface SimulationStore extends SimulationState {
  setEntities: (entities: Entity[]) => void
  selectEntity: (entity: Entity | null) => void
  togglePause: () => void
  setSpeedMultiplier: (speed: number) => void
  setLoading: (loading: boolean) => void
  setError: (error: string | null) => void
  updateEntity: (id: string, updates: Partial<Entity>) => void
}

export const useSimulationStore = create<SimulationStore>((set) => ({
  entities: [],
  selectedEntity: null,
  isPaused: false,
  speedMultiplier: 1,
  isLoading: false,
  error: null,
  
  setEntities: (entities) => set({ entities }),
  selectEntity: (entity) => set({ selectedEntity: entity }),
  togglePause: () => set((state) => ({ isPaused: !state.isPaused })),
  setSpeedMultiplier: (speed) => set({ speedMultiplier: speed }),
  setLoading: (loading) => set({ isLoading: loading }),
  setError: (error) => set({ error }),
  updateEntity: (id, updates) => set((state) => ({
    entities: state.entities.map((e) => 
      e.id === id ? { ...e, ...updates } : e
    )
  }))
}))