import { useMemo, useState, type FormEvent } from 'react'
import { Plus } from 'lucide-react'
import { useFitness } from '../context/FitnessContext'
import { Card } from '../components/Card'
import { uid } from '../lib/stats'
import type { MuscleGroup } from '../types'

const muscleGroups: MuscleGroup[] = [
  'Chest',
  'Back',
  'Legs',
  'Shoulders',
  'Arms',
  'Core',
  'Cardio',
  'Full Body',
]

export default function Exercises() {
  const { exercises, addExercise } = useFitness()
  const [name, setName] = useState('')
  const [muscleGroup, setMuscleGroup] = useState<MuscleGroup>('Chest')

  const grouped = useMemo(() => {
    const map = new Map<MuscleGroup, typeof exercises>()
    for (const group of muscleGroups) map.set(group, [])
    for (const ex of exercises) map.get(ex.muscleGroup)?.push(ex)
    return map
  }, [exercises])

  function handleSubmit(e: FormEvent) {
    e.preventDefault()
    const trimmed = name.trim()
    if (!trimmed) return
    addExercise({ id: uid(), name: trimmed, muscleGroup, custom: true })
    setName('')
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Exercise library</h1>
        <p className="text-slate-400">{exercises.length} exercises available.</p>
      </div>

      <Card>
        <h2 className="mb-3 text-lg font-semibold text-white">Add a custom exercise</h2>
        <form onSubmit={handleSubmit} className="flex flex-wrap items-end gap-3">
          <label className="flex flex-1 min-w-[200px] flex-col gap-1 text-sm text-slate-300">
            Name
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="input"
              placeholder="Cable Fly"
            />
          </label>
          <label className="flex flex-col gap-1 text-sm text-slate-300">
            Muscle group
            <select
              value={muscleGroup}
              onChange={(e) => setMuscleGroup(e.target.value as MuscleGroup)}
              className="input"
            >
              {muscleGroups.map((group) => (
                <option key={group} value={group}>
                  {group}
                </option>
              ))}
            </select>
          </label>
          <button
            type="submit"
            className="flex items-center gap-1.5 rounded-md bg-emerald-500 px-3 py-2 text-sm font-semibold text-slate-950 hover:bg-emerald-400"
          >
            <Plus className="h-4 w-4" /> Add
          </button>
        </form>
      </Card>

      {muscleGroups.map((group) => {
        const items = grouped.get(group) ?? []
        if (items.length === 0) return null
        return (
          <Card key={group}>
            <h2 className="mb-3 text-lg font-semibold text-white">{group}</h2>
            <div className="flex flex-wrap gap-2">
              {items.map((ex) => (
                <span
                  key={ex.id}
                  className="rounded-full border border-slate-800 bg-slate-800/50 px-3 py-1 text-sm text-slate-200"
                >
                  {ex.name}
                  {ex.custom && <span className="ml-1 text-xs text-emerald-400">custom</span>}
                </span>
              ))}
            </div>
          </Card>
        )
      })}
    </div>
  )
}
