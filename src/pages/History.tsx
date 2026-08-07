import { useState } from 'react'
import { ChevronDown, ChevronUp, Clock, Trash2 } from 'lucide-react'
import { useFitness } from '../context/FitnessContext'
import { Card } from '../components/Card'
import { formatDate, workoutVolume } from '../lib/stats'

export default function History() {
  const { workouts, exercises, deleteWorkout } = useFitness()
  const [expandedId, setExpandedId] = useState<string | null>(null)

  function exerciseName(exerciseId: string) {
    return exercises.find((ex) => ex.id === exerciseId)?.name ?? 'Unknown exercise'
  }

  const sorted = [...workouts].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold text-white">History</h1>
        <p className="text-slate-400">{workouts.length} workout{workouts.length === 1 ? '' : 's'} logged.</p>
      </div>

      {sorted.length === 0 ? (
        <Card>
          <p className="py-8 text-center text-slate-500">Nothing here yet. Go log a workout!</p>
        </Card>
      ) : (
        <div className="flex flex-col gap-3">
          {sorted.map((w) => {
            const expanded = expandedId === w.id
            return (
              <Card key={w.id}>
                <button
                  type="button"
                  onClick={() => setExpandedId(expanded ? null : w.id)}
                  className="flex w-full items-center justify-between text-left"
                >
                  <div>
                    <p className="font-semibold text-slate-100">{w.name}</p>
                    <p className="flex items-center gap-2 text-xs text-slate-500">
                      {formatDate(w.date)}
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3 w-3" /> {w.durationMin}m
                      </span>
                      <span>{workoutVolume(w).toLocaleString()} kg</span>
                    </p>
                  </div>
                  {expanded ? (
                    <ChevronUp className="h-5 w-5 text-slate-500" />
                  ) : (
                    <ChevronDown className="h-5 w-5 text-slate-500" />
                  )}
                </button>

                {expanded && (
                  <div className="mt-4 flex flex-col gap-3 border-t border-slate-800 pt-4">
                    {w.exercises.map((entry) => (
                      <div key={entry.id}>
                        <p className="mb-1 text-sm font-medium text-slate-200">
                          {exerciseName(entry.exerciseId)}
                        </p>
                        <div className="flex flex-wrap gap-2">
                          {entry.sets.map((s, i) => (
                            <span
                              key={s.id}
                              className="rounded-md bg-slate-800 px-2 py-1 text-xs text-slate-300"
                            >
                              Set {i + 1}: {s.reps} × {s.weight}kg
                            </span>
                          ))}
                        </div>
                      </div>
                    ))}
                    {w.notes && <p className="text-sm italic text-slate-400">"{w.notes}"</p>}
                    <button
                      type="button"
                      onClick={() => deleteWorkout(w.id)}
                      className="flex items-center gap-1.5 self-start rounded-md px-3 py-1.5 text-sm text-red-400 hover:bg-red-500/10"
                    >
                      <Trash2 className="h-4 w-4" /> Delete workout
                    </button>
                  </div>
                )}
              </Card>
            )
          })}
        </div>
      )}
    </div>
  )
}
