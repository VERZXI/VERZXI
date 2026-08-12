import { createContext, useContext, useMemo, type ReactNode } from 'react'
import { useLocalStorage } from '../hooks/useLocalStorage'
import type { MealEntry, MealPlanItem, NutritionGoals } from '../types'

interface NutritionContextValue {
  meals: MealEntry[]
  goals: NutritionGoals
  mealPlan: MealPlanItem[]
  addMeal: (meal: MealEntry) => void
  deleteMeal: (id: string) => void
  setGoals: (goals: NutritionGoals) => void
  addPlanItem: (item: MealPlanItem) => void
  deletePlanItem: (id: string) => void
}

const NutritionContext = createContext<NutritionContextValue | null>(null)

const defaultGoals: NutritionGoals = { calories: 2200, proteinG: 150, carbsG: 220, fatG: 70 }

export function NutritionProvider({ children }: { children: ReactNode }) {
  const [meals, setMeals] = useLocalStorage<MealEntry[]>('nutrition.meals', [])
  const [goals, setGoalsState] = useLocalStorage<NutritionGoals>('nutrition.goals', defaultGoals)
  const [mealPlan, setMealPlan] = useLocalStorage<MealPlanItem[]>('nutrition.mealPlan', [])

  const value = useMemo<NutritionContextValue>(
    () => ({
      meals,
      goals,
      mealPlan,
      addMeal: (meal) => setMeals((prev) => [meal, ...prev]),
      deleteMeal: (id) => setMeals((prev) => prev.filter((m) => m.id !== id)),
      setGoals: (next) => setGoalsState(next),
      addPlanItem: (item) => setMealPlan((prev) => [...prev, item]),
      deletePlanItem: (id) => setMealPlan((prev) => prev.filter((p) => p.id !== id)),
    }),
    [meals, goals, mealPlan, setMeals, setGoalsState, setMealPlan],
  )

  return <NutritionContext.Provider value={value}>{children}</NutritionContext.Provider>
}

export function useNutrition() {
  const ctx = useContext(NutritionContext)
  if (!ctx) throw new Error('useNutrition must be used within a NutritionProvider')
  return ctx
}
