import { useState } from 'react'
import { RotateCcw } from 'lucide-react'
import { useProfile } from '../context/ProfileContext'
import { useFitness } from '../context/FitnessContext'
import { useNutrition } from '../context/NutritionContext'
import { Card } from '../components/Card'

const AVATARS = ['🙂', '💪', '🏃', '🥗', '🏋️', '🚴', '🧘', '🔥']

export default function Profile() {
  const { profile, setProfile } = useProfile()
  const { goal, setWeeklyGoal } = useFitness()
  const { goals, setGoals } = useNutrition()

  const [name, setName] = useState(profile.name)
  const [calories, setCalories] = useState(goals.calories)
  const [proteinG, setProteinG] = useState(goals.proteinG)
  const [carbsG, setCarbsG] = useState(goals.carbsG)
  const [fatG, setFatG] = useState(goals.fatG)
  const [weeklyTarget, setWeeklyTarget] = useState(goal.targetWorkoutsPerWeek)
  const [saved, setSaved] = useState(false)

  function save() {
    setProfile({ ...profile, name: name.trim() })
    setGoals({ calories, proteinG, carbsG, fatG })
    setWeeklyGoal(weeklyTarget)
    setSaved(true)
    setTimeout(() => setSaved(false), 1800)
  }

  function resetData() {
    if (!window.confirm('This clears all workouts, meals, plans and goals from this device. Continue?')) return
    window.localStorage.clear()
    window.location.reload()
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Profile</h1>
        <p className="text-slate-400">Personalize your app and daily targets.</p>
      </div>

      <Card className="flex flex-col gap-4">
        <div className="flex items-center gap-4">
          <span className="flex h-16 w-16 items-center justify-center rounded-full bg-slate-800 text-3xl">
            {profile.avatar}
          </span>
          <label className="flex flex-1 flex-col gap-1 text-sm text-slate-300">
            Display name
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="input"
              placeholder="Your name"
            />
          </label>
        </div>
        <div>
          <p className="mb-2 text-sm text-slate-300">Avatar</p>
          <div className="flex flex-wrap gap-2">
            {AVATARS.map((emoji) => (
              <button
                key={emoji}
                type="button"
                onClick={() => setProfile({ ...profile, avatar: emoji })}
                className={`flex h-10 w-10 items-center justify-center rounded-full text-xl transition-colors ${
                  profile.avatar === emoji ? 'bg-emerald-500/20 ring-2 ring-emerald-400' : 'bg-slate-800 hover:bg-slate-700'
                }`}
              >
                {emoji}
              </button>
            ))}
          </div>
        </div>
      </Card>

      <Card className="flex flex-col gap-3">
        <h2 className="text-lg font-semibold text-white">Weekly workout goal</h2>
        <label className="flex flex-col gap-1 text-sm text-slate-300">
          Workouts per week
          <input
            type="number"
            min={1}
            max={14}
            value={weeklyTarget}
            onChange={(e) => setWeeklyTarget(Number(e.target.value))}
            className="input"
          />
        </label>
      </Card>

      <Card className="flex flex-col gap-3">
        <h2 className="text-lg font-semibold text-white">Daily nutrition targets</h2>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Calories (kcal)" value={calories} onChange={setCalories} />
          <Field label="Protein (g)" value={proteinG} onChange={setProteinG} />
          <Field label="Carbs (g)" value={carbsG} onChange={setCarbsG} />
          <Field label="Fat (g)" value={fatG} onChange={setFatG} />
        </div>
      </Card>

      <button
        type="button"
        onClick={save}
        className="rounded-md bg-emerald-500 px-5 py-2.5 font-semibold text-slate-950 hover:bg-emerald-400"
      >
        {saved ? 'Saved!' : 'Save changes'}
      </button>

      <Card className="flex items-center justify-between border-red-500/20">
        <div>
          <p className="font-medium text-slate-100">Reset all data</p>
          <p className="text-xs text-slate-500">Clears workouts, meals, plans and goals.</p>
        </div>
        <button
          type="button"
          onClick={resetData}
          className="flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm text-red-400 hover:bg-red-500/10"
        >
          <RotateCcw className="h-4 w-4" /> Reset
        </button>
      </Card>
    </div>
  )
}

function Field({
  label,
  value,
  onChange,
}: {
  label: string
  value: number
  onChange: (value: number) => void
}) {
  return (
    <label className="flex flex-col gap-1 text-sm text-slate-300">
      {label}
      <input type="number" min={0} value={value} onChange={(e) => onChange(Number(e.target.value))} className="input" />
    </label>
  )
}
