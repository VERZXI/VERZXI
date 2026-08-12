import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { Camera, Dumbbell, Flame, Sparkles, Target } from 'lucide-react'
import { useFitness } from '../context/FitnessContext'
import { useNutrition } from '../context/NutritionContext'
import { Card, StatCard } from '../components/Card'
import { MacroRing } from '../components/MacroRing'
import { currentStreak, formatDate, workoutVolume, workoutsThisWeek } from '../lib/stats'
import { mealTotals } from '../lib/mealAI'
import { todayISODate } from '../lib/time'

export default function Home() {
  const { workouts, goal } = useFitness()
  const { meals, goals } = useNutrition()

  const streak = currentStreak(workouts)
  const thisWeek = workoutsThisWeek(workouts)
  const goalProgress = Math.min(100, Math.round((thisWeek.length / goal.targetWorkoutsPerWeek) * 100))
  const recent = workouts.slice(0, 3)

  const todayMeals = useMemo(() => meals.filter((m) => m.date === todayISODate()), [meals])
  const totals = useMemo(() => mealTotals(todayMeals.flatMap((m) => m.items)), [todayMeals])

  return (
    <div className="flex flex-col gap-6">
      <div className="grid grid-cols-2 gap-3">
        <Link
          to="/meals"
          className="flex items-center gap-2.5 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3.5 hover:bg-emerald-500/15"
        >
          <div className="rounded-full bg-emerald-500/20 p-2">
            <Camera className="h-4 w-4 text-emerald-400" />
          </div>
          <span className="text-sm font-semibold text-white">Scan a meal</span>
        </Link>
        <Link
          to="/workouts"
          className="flex items-center gap-2.5 rounded-xl border border-sky-500/30 bg-sky-500/10 px-4 py-3.5 hover:bg-sky-500/15"
        >
          <div className="rounded-full bg-sky-500/20 p-2">
            <Dumbbell className="h-4 w-4 text-sky-400" />
          </div>
          <span className="text-sm font-semibold text-white">Log workout</span>
        </Link>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <StatCard
          label="Current streak"
          value={`${streak} day${streak === 1 ? '' : 's'}`}
          icon={<Flame className="h-4 w-4 text-orange-400" />}
        />
        <StatCard
          label="This week"
          value={`${thisWeek.length}/${goal.targetWorkoutsPerWeek}`}
          sub="workouts"
          icon={<Target className="h-4 w-4 text-emerald-400" />}
        />
      </div>

      <Card>
        <div className="mb-2 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-white">Weekly goal</h2>
          <span className="text-sm text-slate-400">{goalProgress}%</span>
        </div>
        <div className="h-2 w-full overflow-hidden rounded-full bg-slate-800">
          <div className="h-full rounded-full bg-emerald-500 transition-all" style={{ width: `${goalProgress}%` }} />
        </div>
      </Card>

      <Card className="flex flex-col items-center gap-4">
        <div className="flex w-full items-center justify-between">
          <h2 className="text-lg font-semibold text-white">Today's nutrition</h2>
          <Link to="/meals" className="text-sm text-emerald-400 hover:underline">
            Details
          </Link>
        </div>
        <div className="grid w-full grid-cols-4 gap-2">
          <MacroRing label="Calories" value={totals.calories} goal={goals.calories} unit="" color="#10b981" />
          <MacroRing label="Protein" value={totals.proteinG} goal={goals.proteinG} unit="g" color="#38bdf8" />
          <MacroRing label="Carbs" value={totals.carbsG} goal={goals.carbsG} unit="g" color="#f59e0b" />
          <MacroRing label="Fat" value={totals.fatG} goal={goals.fatG} unit="g" color="#f472b6" />
        </div>
      </Card>

      <Card>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-white">Recent workouts</h2>
          <Link to="/workouts?tab=history" className="text-sm text-emerald-400 hover:underline">
            View all
          </Link>
        </div>
        {recent.length === 0 ? (
          <div className="flex flex-col items-center gap-2 py-8 text-center">
            <Dumbbell className="h-8 w-8 text-slate-700" />
            <p className="text-slate-400">No workouts logged yet.</p>
            <Link
              to="/workouts"
              className="rounded-md bg-emerald-500 px-4 py-2 text-sm font-semibold text-slate-950 hover:bg-emerald-400"
            >
              Log your first workout
            </Link>
          </div>
        ) : (
          <ul className="flex flex-col gap-2">
            {recent.map((w) => (
              <li key={w.id} className="flex items-center justify-between rounded-lg border border-slate-800 px-3 py-2">
                <div>
                  <p className="font-medium text-slate-100">{w.name}</p>
                  <p className="text-xs text-slate-500">{formatDate(w.date)}</p>
                </div>
                <span className="text-sm text-slate-400">{workoutVolume(w).toLocaleString()} kg</span>
              </li>
            ))}
          </ul>
        )}
      </Card>

      {todayMeals.length === 0 && (
        <Card className="flex items-center gap-3 border-emerald-500/20 bg-emerald-500/5">
          <Sparkles className="h-5 w-5 shrink-0 text-emerald-400" />
          <p className="text-sm text-slate-300">
            Snap a photo of your next meal — AI will estimate calories, protein, carbs and fat for you.
          </p>
        </Card>
      )}
    </div>
  )
}
