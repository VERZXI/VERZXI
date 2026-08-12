import { useMemo, useState } from 'react'
import { Camera, Sparkles, Trash2, UtensilsCrossed } from 'lucide-react'
import { useNutrition } from '../context/NutritionContext'
import { Card } from '../components/Card'
import { MacroRing } from '../components/MacroRing'
import { Sheet } from '../components/Sheet'
import AddMealFlow from '../components/AddMealFlow'
import { mealTotals } from '../lib/mealAI'
import { todayISODate } from '../lib/time'

export default function Meals() {
  const { meals, goals, deleteMeal } = useNutrition()
  const [adding, setAdding] = useState(false)

  const todayMeals = useMemo(() => {
    const today = todayISODate()
    return meals.filter((m) => m.date === today).sort((a, b) => a.time.localeCompare(b.time))
  }, [meals])

  const totals = useMemo(() => mealTotals(todayMeals.flatMap((m) => m.items)), [todayMeals])

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Meals</h1>
          <p className="text-slate-400">Today's nutrition at a glance.</p>
        </div>
        <button
          type="button"
          onClick={() => setAdding(true)}
          className="flex items-center gap-1.5 rounded-md bg-emerald-500 px-3 py-2 text-sm font-semibold text-slate-950 hover:bg-emerald-400"
        >
          <Camera className="h-4 w-4" /> Add meal
        </button>
      </div>

      <Card className="flex flex-col items-center gap-4">
        <MacroRing label="Calories" value={totals.calories} goal={goals.calories} unit="kcal" color="#10b981" size={140} />
        <div className="grid w-full grid-cols-3 gap-2">
          <MacroRing label="Protein" value={totals.proteinG} goal={goals.proteinG} unit="g" color="#38bdf8" />
          <MacroRing label="Carbs" value={totals.carbsG} goal={goals.carbsG} unit="g" color="#f59e0b" />
          <MacroRing label="Fat" value={totals.fatG} goal={goals.fatG} unit="g" color="#f472b6" />
        </div>
      </Card>

      <div>
        <h2 className="mb-3 text-lg font-semibold text-white">Today's meals</h2>
        {todayMeals.length === 0 ? (
          <Card>
            <div className="flex flex-col items-center gap-2 py-8 text-center">
              <UtensilsCrossed className="h-8 w-8 text-slate-700" />
              <p className="text-slate-400">No meals logged yet today.</p>
              <button
                type="button"
                onClick={() => setAdding(true)}
                className="rounded-md bg-emerald-500 px-4 py-2 text-sm font-semibold text-slate-950 hover:bg-emerald-400"
              >
                Log your first meal
              </button>
            </div>
          </Card>
        ) : (
          <div className="flex flex-col gap-3">
            {todayMeals.map((meal) => {
              const mealTotal = mealTotals(meal.items)
              return (
                <Card key={meal.id} className="flex gap-3">
                  {meal.photo ? (
                    <img src={meal.photo} alt={meal.name} className="h-16 w-16 shrink-0 rounded-lg object-cover" />
                  ) : (
                    <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-lg bg-slate-800">
                      <UtensilsCrossed className="h-6 w-6 text-slate-600" />
                    </div>
                  )}
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <p className="font-semibold text-slate-100">{meal.name}</p>
                      <button
                        type="button"
                        onClick={() => deleteMeal(meal.id)}
                        className="text-slate-500 hover:text-red-400"
                        aria-label="Delete meal"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                    <p className="text-xs text-slate-500">
                      {meal.slot} · {meal.time}
                      {meal.source === 'photo' && (
                        <span className="ml-1 inline-flex items-center gap-0.5 text-emerald-400">
                          <Sparkles className="h-3 w-3" /> AI scanned
                        </span>
                      )}
                    </p>
                    <p className="mt-1 text-sm text-slate-300">
                      {Math.round(mealTotal.calories)} kcal · P{Math.round(mealTotal.proteinG)} C
                      {Math.round(mealTotal.carbsG)} F{Math.round(mealTotal.fatG)}
                    </p>
                  </div>
                </Card>
              )
            })}
          </div>
        )}
      </div>

      {adding && (
        <Sheet title="Add a meal" onClose={() => setAdding(false)}>
          <AddMealFlow onDone={() => setAdding(false)} />
        </Sheet>
      )}
    </div>
  )
}
