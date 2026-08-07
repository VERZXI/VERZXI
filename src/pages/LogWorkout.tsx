import { useState, type FormEvent, type ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import { Plus, Trash2, Save } from 'lucide-react'
import { useFitness } from '../context/FitnessContext'
import { Card } from '../components/Card'
import { uid } from '../lib/stats'
import type { SetEntry, Workout, WorkoutExercise } from '../types'

function newSet(): SetEntry {
  return { id: uid(), reps: 10, weight: 0 }
}

export default function LogWorkout() {
  const { exercises, addWorkout } = useFitness()
  const navigate = useNavigate()

  const [name, setName] = useState('Workout')
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10))
  const [durationMin, setDurationMin] = useState(45)
  const [notes, setNotes] = useState('')
  const [entries, setEntries] = useState<WorkoutExercise[]>([])
  const [pickerExerciseId, setPickerExerciseId] = useState(exercises[0]?.id ?? '')

  function addExercise() {
    if (!pickerExerciseId) return
    setEntries((prev) => [
      ...prev,
      { id: uid(), exerciseId: pickerExerciseId, sets: [newSet()] },
    ])
  }

  function removeExercise(entryId: string) {
    setEntries((prev) => prev.filter((e) => e.id !== entryId))
  }

  function addSet(entryId: string) {
    setEntries((prev) =>
      prev.map((e) => (e.id === entryId ? { ...e, sets: [...e.sets, newSet()] } : e)),
    )
  }

  function removeSet(entryId: string, setId: string) {
    setEntries((prev) =>
      prev.map((e) =>
        e.id === entryId ? { ...e, sets: e.sets.filter((s) => s.id !== setId) } : e,
      ),
    )
  }

  function updateSet(entryId: string, setId: string, field: 'reps' | 'weight', value: number) {
    setEntries((prev) =>
      prev.map((e) =>
        e.id === entryId
          ? {
              ...e,
              sets: e.sets.map((s) => (s.id === setId ? { ...s, [field]: value } : s)),
            }
          : e,
      ),
    )
  }

  function exerciseName(exerciseId: string) {
    return exercises.find((ex) => ex.id === exerciseId)?.name ?? 'Unknown exercise'
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (entries.length === 0) return

    const workout: Workout = {
      id: uid(),
      name: name.trim() || 'Workout',
      date: new Date(date).toISOString(),
      durationMin,
      notes: notes.trim() || undefined,
      exercises: entries,
    }
    addWorkout(workout)
    navigate('/history')
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Log a workout</h1>
        <p className="text-slate-400">Record what you trained today.</p>
      </div>

      <Card className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Field label="Workout name">
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="input"
            placeholder="Push day"
          />
        </Field>
        <Field label="Date">
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="input"
          />
        </Field>
        <Field label="Duration (min)">
          <input
            type="number"
            min={0}
            value={durationMin}
            onChange={(e) => setDurationMin(Number(e.target.value))}
            className="input"
          />
        </Field>
      </Card>

      <Card>
        <div className="mb-4 flex flex-wrap items-end gap-3">
          <Field label="Add exercise" className="flex-1 min-w-[200px]">
            <select
              value={pickerExerciseId}
              onChange={(e) => setPickerExerciseId(e.target.value)}
              className="input"
            >
              {exercises.map((ex) => (
                <option key={ex.id} value={ex.id}>
                  {ex.name} · {ex.muscleGroup}
                </option>
              ))}
            </select>
          </Field>
          <button
            type="button"
            onClick={addExercise}
            className="flex items-center gap-1.5 rounded-md bg-emerald-500 px-3 py-2 text-sm font-semibold text-slate-950 hover:bg-emerald-400"
          >
            <Plus className="h-4 w-4" /> Add
          </button>
        </div>

        {entries.length === 0 ? (
          <p className="py-6 text-center text-slate-500">No exercises added yet.</p>
        ) : (
          <div className="flex flex-col gap-4">
            {entries.map((entry) => (
              <div key={entry.id} className="rounded-lg border border-slate-800 p-3">
                <div className="mb-2 flex items-center justify-between">
                  <h3 className="font-semibold text-slate-100">{exerciseName(entry.exerciseId)}</h3>
                  <button
                    type="button"
                    onClick={() => removeExercise(entry.id)}
                    className="text-slate-500 hover:text-red-400"
                    aria-label="Remove exercise"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>

                <div className="flex flex-col gap-2">
                  <div className="grid grid-cols-[2rem_1fr_1fr_2rem] gap-2 text-xs text-slate-500">
                    <span>#</span>
                    <span>Reps</span>
                    <span>Weight (kg)</span>
                    <span />
                  </div>
                  {entry.sets.map((set, i) => (
                    <div key={set.id} className="grid grid-cols-[2rem_1fr_1fr_2rem] items-center gap-2">
                      <span className="text-sm text-slate-400">{i + 1}</span>
                      <input
                        type="number"
                        min={0}
                        value={set.reps}
                        onChange={(e) => updateSet(entry.id, set.id, 'reps', Number(e.target.value))}
                        className="input"
                      />
                      <input
                        type="number"
                        min={0}
                        step={0.5}
                        value={set.weight}
                        onChange={(e) => updateSet(entry.id, set.id, 'weight', Number(e.target.value))}
                        className="input"
                      />
                      <button
                        type="button"
                        onClick={() => removeSet(entry.id, set.id)}
                        className="text-slate-500 hover:text-red-400"
                        aria-label="Remove set"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                  <button
                    type="button"
                    onClick={() => addSet(entry.id)}
                    className="mt-1 self-start text-sm text-emerald-400 hover:underline"
                  >
                    + Add set
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>

      <Card>
        <Field label="Notes">
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            className="input min-h-20 resize-y"
            placeholder="How did it feel?"
          />
        </Field>
      </Card>

      <button
        type="submit"
        disabled={entries.length === 0}
        className="flex items-center justify-center gap-2 self-start rounded-md bg-emerald-500 px-5 py-2.5 font-semibold text-slate-950 hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-40"
      >
        <Save className="h-4 w-4" /> Save workout
      </button>
    </form>
  )
}

function Field({
  label,
  children,
  className = '',
}: {
  label: string
  children: ReactNode
  className?: string
}) {
  return (
    <label className={`flex flex-col gap-1 text-sm text-slate-300 ${className}`}>
      {label}
      {children}
    </label>
  )
}
