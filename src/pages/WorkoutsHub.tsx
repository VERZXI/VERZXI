import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Dumbbell, History as HistoryIcon, ListChecks, TrendingUp } from 'lucide-react'
import LogWorkout from './LogWorkout'
import History from './History'
import Progress from './Progress'
import Exercises from './Exercises'

type Tab = 'log' | 'history' | 'progress' | 'exercises'

const TABS: { key: Tab; label: string; icon: typeof Dumbbell }[] = [
  { key: 'log', label: 'Log', icon: Dumbbell },
  { key: 'history', label: 'History', icon: HistoryIcon },
  { key: 'progress', label: 'Progress', icon: TrendingUp },
  { key: 'exercises', label: 'Exercises', icon: ListChecks },
]

function isTab(value: string | null): value is Tab {
  return value === 'log' || value === 'history' || value === 'progress' || value === 'exercises'
}

export default function WorkoutsHub() {
  const [searchParams, setSearchParams] = useSearchParams()
  const initial = searchParams.get('tab')
  const [tab, setTab] = useState<Tab>(isTab(initial) ? initial : 'log')

  function selectTab(next: Tab) {
    setTab(next)
    setSearchParams(next === 'log' ? {} : { tab: next }, { replace: true })
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Workouts</h1>
        <p className="text-slate-400">Plan, log, and track your training.</p>
      </div>

      <div className="grid grid-cols-4 gap-1 rounded-lg bg-slate-900 p-1">
        {TABS.map(({ key, label, icon: Icon }) => (
          <button
            key={key}
            type="button"
            onClick={() => selectTab(key)}
            className={`flex flex-col items-center gap-1 rounded-md px-2 py-2 text-xs font-medium transition-colors ${
              tab === key ? 'bg-emerald-500/15 text-emerald-400' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Icon className="h-4 w-4" />
            {label}
          </button>
        ))}
      </div>

      {tab === 'log' && <LogWorkout onSaved={() => selectTab('history')} />}
      {tab === 'history' && <History />}
      {tab === 'progress' && <Progress />}
      {tab === 'exercises' && <Exercises />}
    </div>
  )
}
