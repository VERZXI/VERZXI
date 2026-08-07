export type MuscleGroup =
  | 'Chest'
  | 'Back'
  | 'Legs'
  | 'Shoulders'
  | 'Arms'
  | 'Core'
  | 'Cardio'
  | 'Full Body'

export interface Exercise {
  id: string
  name: string
  muscleGroup: MuscleGroup
  custom?: boolean
}

export interface SetEntry {
  id: string
  reps: number
  weight: number
}

export interface WorkoutExercise {
  id: string
  exerciseId: string
  sets: SetEntry[]
}

export interface Workout {
  id: string
  date: string
  name: string
  durationMin: number
  notes?: string
  exercises: WorkoutExercise[]
}

export interface FitnessData {
  exercises: Exercise[]
  workouts: Workout[]
  goals: Goal[]
}

export interface Goal {
  id: string
  label: string
  targetWorkoutsPerWeek: number
}
