import { useMemo, useState, type ReactNode } from 'react'
import { CheckCircle2, Dumbbell, Plus, Trash2, UtensilsCrossed } from 'lucide-react'
import { useFitness } from '../context/FitnessContext'
import { useNutrition } from '../context/NutritionContext'
import { Card } from '../components/Card'
import { Sheet } from '../components/Sheet'
import { uid } from '../lib/stats'
import type { DayOfWeek, MealSlot, WorkoutPlanItem } from '../types'

const DAY_LABELS: { day: DayOfWeek; label: string }[] = [
  { day: 0, label: 'Sun' },
  { day: 1, label: 'Mon' },
  { day: 2, label: 'Tue' },
  { day: 3, label: 'Wed' },
  { day: 4, label: 'Thu' },
  { day: 5, label: 'Fri' },
  { day: 6, label: 'Sat' },
]

const MEAL_SLOTS: MealSlot[] = ['Breakfast', 'Lunch', 'Dinner', 'Snack']

type Tab = 'workouts' | 'meals'

export default function Planner() {
  const [tab, setTab] = useState<Tab>('workouts')
  const [day, setDay] = useState<DayOfWeek>(new Date().getDay() as DayOfWeek)
  const [adding, setAdding] = useState(false)

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Weekly plan</h1>
        <p className="text-slate-400">Schedule your workouts and meals ahead of time.</p>
      </div>

      <div className="flex gap-1 rounded-lg bg-slate-900 p-1">
        <TabButton active={tab === 'workouts'} onClick={() => setTab('workouts')} icon={<Dumbbell className="h-4 w-4" />} label="Workouts" />
        <TabButton active={tab === 'meals'} onClick={() => setTab('meals')} icon={<UtensilsCrossed className="h-4 w-4" />} label="Meals" />
      </div>

      <div className="flex gap-2 overflow-x-auto pb-1">
        {DAY_LABELS.map(({ day: d, label }) => (
          <button
            key={d}
            type="button"
            onClick={() => setDay(d)}
            className={`flex h-11 w-11 shrink-0 flex-col items-center justify-center rounded-full text-sm font-semibold transition-colors ${
              d === day
                ? 'bg-emerald-500 text-slate-950'
                : d === (new Date().getDay() as DayOfWeek)
                  ? 'bg-slate-800 text-emerald-400'
                  : 'bg-slate-900 text-slate-400 hover:bg-slate-800'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold text-white">
          {DAY_LABELS.find((d) => d.day === day)?.label}
          {day === (new Date().getDay() as DayOfWeek) && <span className="ml-2 text-xs text-emerald-400">Today</span>}
        </h2>
        <button
          type="button"
          onClick={() => setAdding(true)}
          className="flex items-center gap-1.5 rounded-md bg-emerald-500 px-3 py-2 text-sm font-semibold text-slate-950 hover:bg-emerald-400"
        >
          <Plus className="h-4 w-4" /> Add
        </button>
      </div>

      {tab === 'workouts' ? <WorkoutPlanList day={day} /> : <MealPlanList day={day} />}

      {adding && tab === 'workouts' && (
        <Sheet title="Plan a workout" onClose={() => setAdding(false)}>
          <AddWorkoutPlanForm day={day} onDone={() => setAdding(false)} />
        </Sheet>
      )}
      {adding && tab === 'meals' && (
        <Sheet title="Plan a meal" onClose={() => setAdding(false)}>
          <AddMealPlanForm day={day} onDone={() => setAdding(false)} />
        </Sheet>
      )}
    </div>
  )
}

function TabButton({
  active,
  onClick,
  icon,
  label,
}: {
  active: boolean
  onClick: () => void
  icon: ReactNode
  label: string
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex flex-1 items-center justify-center gap-1.5 rounded-md px-3 py-2 text-sm font-medium transition-colors ${
        active ? 'bg-emerald-500/15 text-emerald-400' : 'text-slate-400 hover:text-slate-200'
      }`}
    >
      {icon}
      {label}
    </button>
  )
}

function WorkoutPlanList({ day }: { day: DayOfWeek }) {
  const { workoutPlan, exercises, deletePlanItem, addWorkout } = useFitness()
  const items = useMemo(() => workoutPlan.filter((p) => p.day === day), [workoutPlan, day])

  function exerciseName(id: string) {
    return exercises.find((ex) => ex.id === id)?.name ?? 'Unknown'
  }

  function markDone(item: WorkoutPlanItem) {
    addWorkout({
      id: uid(),
      name: item.name,
      date: new Date().toISOString(),
      durationMin: 45,
      notes: 'Completed from weekly plan',
      exercises: item.exerciseIds.map((exerciseId) => ({
        id: uid(),
        exerciseId,
        sets: [{ id: uid(), reps: 10, weight: 0 }],
      })),
    })
  }

  if (items.length === 0) {
    return (
      <Card>
        <p className="py-8 text-center text-slate-500">No workout planned for this day.</p>
      </Card>
    )
  }

  return (
    <div className="flex flex-col gap-3">
      {items.map((item) => (
        <Card key={item.id}>
          <div className="mb-2 flex items-center justify-between">
            <h3 className="font-semibold text-slate-100">{item.name}</h3>
            <button
              type="button"
              onClick={() => deletePlanItem(item.id)}
              className="text-slate-500 hover:text-red-400"
              aria-label="Remove plan item"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
          <div className="mb-3 flex flex-wrap gap-2">
            {item.exerciseIds.map((id) => (
              <span key={id} className="rounded-full bg-slate-800 px-2.5 py-1 text-xs text-slate-300">
                {exerciseName(id)}
              </span>
            ))}
          </div>
          <button
            type="button"
            onClick={() => markDone(item)}
            className="flex items-center gap-1.5 rounded-md bg-emerald-500/15 px-3 py-1.5 text-sm font-medium text-emerald-400 hover:bg-emerald-500/25"
          >
            <CheckCircle2 className="h-4 w-4" /> Mark as done
          </button>
        </Card>
      ))}
    </div>
  )
}

function MealPlanList({ day }: { day: DayOfWeek }) {
  const { mealPlan, deletePlanItem } = useNutrition()
  const items = useMemo(() => mealPlan.filter((p) => p.day === day), [mealPlan, day])

  if (items.length === 0) {
    return (
      <Card>
        <p className="py-8 text-center text-slate-500">No meals planned for this day.</p>
      </Card>
    )
  }

  return (
    <div className="flex flex-col gap-3">
      {MEAL_SLOTS.map((slot) => {
        const slotItems = items.filter((i) => i.slot === slot)
        if (slotItems.length === 0) return null
        return (
          <div key={slot}>
            <p className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-slate-500">{slot}</p>
            <div className="flex flex-col gap-2">
              {slotItems.map((item) => (
                <Card key={item.id} className="flex items-center justify-between">
                  <div>
                    <p className="font-medium text-slate-100">{item.name}</p>
                    {item.targetCalories && <p className="text-xs text-slate-500">~{item.targetCalories} kcal</p>}
                  </div>
                  <button
                    type="button"
                    onClick={() => deletePlanItem(item.id)}
                    className="text-slate-500 hover:text-red-400"
                    aria-label="Remove plan item"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </Card>
              ))}
            </div>
          </div>
        )
      })}
    </div>
  )
}

function AddWorkoutPlanForm({ day, onDone }: { day: DayOfWeek; onDone: () => void }) {
  const { exercises, addPlanItem } = useFitness()
  const [name, setName] = useState('Workout')
  const [selected, setSelected] = useState<string[]>([])

  function toggle(id: string) {
    setSelected((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]))
  }

  function save() {
    if (selected.length === 0) return
    addPlanItem({ id: uid(), day, name: name.trim() || 'Workout', exerciseIds: selected })
    onDone()
  }

  return (
    <div className="flex flex-col gap-4">
      <label className="flex flex-col gap-1 text-sm text-slate-300">
        Plan name
        <input value={name} onChange={(e) => setName(e.target.value)} className="input" placeholder="Push day" />
      </label>
      <div>
        <p className="mb-2 text-sm text-slate-300">Exercises</p>
        <div className="flex max-h-64 flex-col gap-1 overflow-y-auto">
          {exercises.map((ex) => (
            <label key={ex.id} className="flex items-center gap-2 rounded-md px-2 py-1.5 text-sm text-slate-200 hover:bg-slate-800">
              <input type="checkbox" checked={selected.includes(ex.id)} onChange={() => toggle(ex.id)} />
              {ex.name} <span className="text-xs text-slate-500">· {ex.muscleGroup}</span>
            </label>
          ))}
        </div>
      </div>
      <button
        type="button"
        onClick={save}
        disabled={selected.length === 0}
        className="rounded-md bg-emerald-500 px-5 py-2.5 font-semibold text-slate-950 hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-40"
      >
        Save to plan
      </button>
    </div>
  )
}

function AddMealPlanForm({ day, onDone }: { day: DayOfWeek; onDone: () => void }) {
  const { addPlanItem } = useNutrition()
  const [name, setName] = useState('')
  const [slot, setSlot] = useState<MealSlot>('Breakfast')
  const [targetCalories, setTargetCalories] = useState<number | ''>('')

  function save() {
    const trimmed = name.trim()
    if (!trimmed) return
    addPlanItem({
      id: uid(),
      day,
      slot,
      name: trimmed,
      targetCalories: targetCalories === '' ? undefined : Number(targetCalories),
    })
    onDone()
  }

  return (
    <div className="flex flex-col gap-4">
      <label className="flex flex-col gap-1 text-sm text-slate-300">
        Meal name
        <input value={name} onChange={(e) => setName(e.target.value)} className="input" placeholder="Overnight oats" />
      </label>
      <label className="flex flex-col gap-1 text-sm text-slate-300">
        Slot
        <select value={slot} onChange={(e) => setSlot(e.target.value as MealSlot)} className="input">
          {MEAL_SLOTS.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </label>
      <label className="flex flex-col gap-1 text-sm text-slate-300">
        Target calories (optional)
        <input
          type="number"
          min={0}
          value={targetCalories}
          onChange={(e) => setTargetCalories(e.target.value === '' ? '' : Number(e.target.value))}
          className="input"
        />
      </label>
      <button
        type="button"
        onClick={save}
        className="rounded-md bg-emerald-500 px-5 py-2.5 font-semibold text-slate-950 hover:bg-emerald-400"
      >
        Save to plan
      </button>
    </div>
  )
}
