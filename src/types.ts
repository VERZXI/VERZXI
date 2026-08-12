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

/** 0 = Sunday ... 6 = Saturday, matches Date#getDay() */
export type DayOfWeek = 0 | 1 | 2 | 3 | 4 | 5 | 6

export interface WorkoutPlanItem {
  id: string
  day: DayOfWeek
  name: string
  exerciseIds: string[]
  notes?: string
}

export interface FoodItem {
  id: string
  name: string
  calories: number
  proteinG: number
  carbsG: number
  fatG: number
}

export type MealSlot = 'Breakfast' | 'Lunch' | 'Dinner' | 'Snack'

export interface MealEntry {
  id: string
  date: string // yyyy-mm-dd
  time: string // HH:mm
  slot: MealSlot
  name: string
  photo?: string // data URL, only present for AI-scanned meals
  items: FoodItem[]
  source: 'photo' | 'manual'
  aiConfidence?: number // 0-1, only present for AI-scanned meals
}

export interface NutritionGoals {
  calories: number
  proteinG: number
  carbsG: number
  fatG: number
}

export interface MealPlanItem {
  id: string
  day: DayOfWeek
  slot: MealSlot
  name: string
  targetCalories?: number
}

export interface Profile {
  name: string
  avatar: string
}
