import { useMemo, useState } from 'react'
import { Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { useFitness } from '../context/FitnessContext'
import { Card } from '../components/Card'

export default function Progress() {
  const { workouts, exercises } = useFitness()

  const exercisesWithData = useMemo(() => {
    const usedIds = new Set(workouts.flatMap((w) => w.exercises.map((e) => e.exerciseId)))
    return exercises.filter((ex) => usedIds.has(ex.id))
  }, [workouts, exercises])

  const [exerciseId, setExerciseId] = useState(exercisesWithData[0]?.id ?? '')
  const activeId = exerciseId || exercisesWithData[0]?.id || ''

  const data = useMemo(() => {
    const points: { date: string; maxWeight: number; volume: number }[] = []
    const sorted = [...workouts].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
    for (const w of sorted) {
      for (const entry of w.exercises) {
        if (entry.exerciseId !== activeId) continue
        const maxWeight = Math.max(0, ...entry.sets.map((s) => s.weight))
        const volume = entry.sets.reduce((sum, s) => sum + s.reps * s.weight, 0)
        points.push({
          date: new Date(w.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }),
          maxWeight,
          volume,
        })
      }
    }
    return points
  }, [workouts, activeId])

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Progress</h1>
        <p className="text-slate-400">Track how your lifts improve over time.</p>
      </div>

      {exercisesWithData.length === 0 ? (
        <Card>
          <p className="py-8 text-center text-slate-500">
            Log a few workouts to start seeing progress charts.
          </p>
        </Card>
      ) : (
        <>
          <Card>
            <label className="flex flex-col gap-1 text-sm text-slate-300">
              Exercise
              <select
                value={activeId}
                onChange={(e) => setExerciseId(e.target.value)}
                className="input max-w-xs"
              >
                {exercisesWithData.map((ex) => (
                  <option key={ex.id} value={ex.id}>
                    {ex.name}
                  </option>
                ))}
              </select>
            </label>
          </Card>

          <Card>
            <h2 className="mb-4 text-lg font-semibold text-white">Max weight per session</h2>
            <ResponsiveContainer width="100%" height={260}>
              <LineChart data={data}>
                <XAxis dataKey="date" stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} width={40} />
                <Tooltip
                  contentStyle={{ background: '#0f172a', border: '1px solid #1e293b', borderRadius: 8 }}
                  labelStyle={{ color: '#e2e8f0' }}
                />
                <Line
                  type="monotone"
                  dataKey="maxWeight"
                  stroke="#10b981"
                  strokeWidth={2}
                  dot={{ r: 3, fill: '#10b981' }}
                />
              </LineChart>
            </ResponsiveContainer>
          </Card>

          <Card>
            <h2 className="mb-4 text-lg font-semibold text-white">Volume per session</h2>
            <ResponsiveContainer width="100%" height={260}>
              <LineChart data={data}>
                <XAxis dataKey="date" stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} width={40} />
                <Tooltip
                  contentStyle={{ background: '#0f172a', border: '1px solid #1e293b', borderRadius: 8 }}
                  labelStyle={{ color: '#e2e8f0' }}
                />
                <Line
                  type="monotone"
                  dataKey="volume"
                  stroke="#38bdf8"
                  strokeWidth={2}
                  dot={{ r: 3, fill: '#38bdf8' }}
                />
              </LineChart>
            </ResponsiveContainer>
          </Card>
        </>
      )}
    </div>
  )
}
