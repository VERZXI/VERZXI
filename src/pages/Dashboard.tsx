import { Link } from 'react-router-dom'
import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { Flame, Dumbbell, Target, TrendingUp } from 'lucide-react'
import { useFitness } from '../context/FitnessContext'
import { Card, StatCard } from '../components/Card'
import { currentStreak, formatDate, last7Days, workoutVolume, workoutsThisWeek } from '../lib/stats'

export default function Dashboard() {
  const { workouts, goal } = useFitness()

  const streak = currentStreak(workouts)
  const thisWeek = workoutsThisWeek(workouts)
  const totalVolume = workouts.reduce((sum, w) => sum + workoutVolume(w), 0)
  const goalProgress = Math.min(100, Math.round((thisWeek.length / goal.targetWorkoutsPerWeek) * 100))

  const chartData = last7Days().map((day) => {
    const dayWorkouts = workouts.filter(
      (w) => new Date(w.date).toDateString() === day.toDateString(),
    )
    const volume = dayWorkouts.reduce((sum, w) => sum + workoutVolume(w), 0)
    return {
      label: day.toLocaleDateString(undefined, { weekday: 'short' }),
      volume,
    }
  })

  const recent = workouts.slice(0, 5)

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Welcome back</h1>
        <p className="text-slate-400">Here's how your training is going.</p>
      </div>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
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
        <StatCard
          label="Total workouts"
          value={String(workouts.length)}
          icon={<Dumbbell className="h-4 w-4 text-sky-400" />}
        />
        <StatCard
          label="Total volume"
          value={`${totalVolume.toLocaleString()} kg`}
          icon={<TrendingUp className="h-4 w-4 text-fuchsia-400" />}
        />
      </div>

      <Card>
        <div className="mb-2 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-white">Weekly goal</h2>
          <span className="text-sm text-slate-400">{goalProgress}%</span>
        </div>
        <div className="h-2 w-full overflow-hidden rounded-full bg-slate-800">
          <div
            className="h-full rounded-full bg-emerald-500 transition-all"
            style={{ width: `${goalProgress}%` }}
          />
        </div>
      </Card>

      <Card>
        <h2 className="mb-4 text-lg font-semibold text-white">Volume, last 7 days</h2>
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={chartData}>
            <XAxis dataKey="label" stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} />
            <YAxis stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} width={40} />
            <Tooltip
              contentStyle={{ background: '#0f172a', border: '1px solid #1e293b', borderRadius: 8 }}
              labelStyle={{ color: '#e2e8f0' }}
              cursor={{ fill: 'rgba(16,185,129,0.08)' }}
            />
            <Bar dataKey="volume" fill="#10b981" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </Card>

      <Card>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-white">Recent workouts</h2>
          <Link to="/history" className="text-sm text-emerald-400 hover:underline">
            View all
          </Link>
        </div>
        {recent.length === 0 ? (
          <EmptyState />
        ) : (
          <ul className="flex flex-col gap-2">
            {recent.map((w) => (
              <li
                key={w.id}
                className="flex items-center justify-between rounded-lg border border-slate-800 px-3 py-2"
              >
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
    </div>
  )
}

function EmptyState() {
  return (
    <div className="flex flex-col items-center gap-2 py-8 text-center">
      <Dumbbell className="h-8 w-8 text-slate-700" />
      <p className="text-slate-400">No workouts logged yet.</p>
      <Link
        to="/log"
        className="rounded-md bg-emerald-500 px-4 py-2 text-sm font-semibold text-slate-950 hover:bg-emerald-400"
      >
        Log your first workout
      </Link>
    </div>
  )
}
