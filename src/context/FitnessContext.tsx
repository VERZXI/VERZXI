import { createContext, useContext, useMemo, type ReactNode } from 'react'
import { useLocalStorage } from '../hooks/useLocalStorage'
import { defaultExercises } from '../lib/defaultExercises'
import type { Exercise, Goal, Workout, WorkoutPlanItem } from '../types'

interface FitnessContextValue {
  exercises: Exercise[]
  workouts: Workout[]
  goal: Goal
  workoutPlan: WorkoutPlanItem[]
  addWorkout: (workout: Workout) => void
  updateWorkout: (workout: Workout) => void
  deleteWorkout: (id: string) => void
  addExercise: (exercise: Exercise) => void
  setWeeklyGoal: (target: number) => void
  addPlanItem: (item: WorkoutPlanItem) => void
  deletePlanItem: (id: string) => void
}

const FitnessContext = createContext<FitnessContextValue | null>(null)

const defaultGoal: Goal = { id: 'default', label: 'Weekly workouts', targetWorkoutsPerWeek: 4 }

export function FitnessProvider({ children }: { children: ReactNode }) {
  const [exercises, setExercises] = useLocalStorage<Exercise[]>('fitness.exercises', defaultExercises)
  const [workouts, setWorkouts] = useLocalStorage<Workout[]>('fitness.workouts', [])
  const [goal, setGoal] = useLocalStorage<Goal>('fitness.goal', defaultGoal)
  const [workoutPlan, setWorkoutPlan] = useLocalStorage<WorkoutPlanItem[]>('fitness.workoutPlan', [])

  const value = useMemo<FitnessContextValue>(
    () => ({
      exercises,
      workouts,
      goal,
      workoutPlan,
      addWorkout: (workout) => setWorkouts((prev) => [workout, ...prev]),
      updateWorkout: (workout) =>
        setWorkouts((prev) => prev.map((w) => (w.id === workout.id ? workout : w))),
      deleteWorkout: (id) => setWorkouts((prev) => prev.filter((w) => w.id !== id)),
      addExercise: (exercise) => setExercises((prev) => [...prev, exercise]),
      setWeeklyGoal: (target) => setGoal((prev) => ({ ...prev, targetWorkoutsPerWeek: target })),
      addPlanItem: (item) => setWorkoutPlan((prev) => [...prev, item]),
      deletePlanItem: (id) => setWorkoutPlan((prev) => prev.filter((p) => p.id !== id)),
    }),
    [exercises, workouts, goal, workoutPlan, setExercises, setWorkouts, setGoal, setWorkoutPlan],
  )

  return <FitnessContext.Provider value={value}>{children}</FitnessContext.Provider>
}

export function useFitness() {
  const ctx = useContext(FitnessContext)
  if (!ctx) throw new Error('useFitness must be used within a FitnessProvider')
  return ctx
}
