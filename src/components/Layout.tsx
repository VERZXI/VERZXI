import { NavLink, Outlet } from 'react-router-dom'
import { CalendarDays, Dumbbell, Flame, Home, User, UtensilsCrossed } from 'lucide-react'
import { useProfile } from '../context/ProfileContext'
import { useFitness } from '../context/FitnessContext'
import { getGreeting } from '../lib/time'
import { currentStreak } from '../lib/stats'

const tabs = [
  { to: '/', label: 'Home', icon: Home, end: true },
  { to: '/workouts', label: 'Workouts', icon: Dumbbell, end: false },
  { to: '/meals', label: 'Meals', icon: UtensilsCrossed, end: false },
  { to: '/plan', label: 'Plan', icon: CalendarDays, end: false },
  { to: '/profile', label: 'Profile', icon: User, end: false },
]

export default function Layout() {
  const { profile } = useProfile()
  const { workouts } = useFitness()
  const streak = currentStreak(workouts)

  return (
    <div className="mx-auto flex h-screen w-full max-w-md flex-col overflow-hidden bg-slate-950 text-slate-100">
      <header className="flex shrink-0 items-center justify-between border-b border-slate-800 px-4 py-3.5">
        <div>
          <p className="text-xs text-slate-500">
            {new Date().toLocaleDateString(undefined, { weekday: 'long', month: 'short', day: 'numeric' })}
          </p>
          <p className="text-base font-semibold text-white">{getGreeting(profile.name || undefined)}</p>
        </div>
        <div className="flex items-center gap-1 rounded-full bg-slate-900 px-2.5 py-1.5">
          <Flame className="h-4 w-4 text-orange-400" />
          <span className="text-sm font-semibold text-white">{streak}</span>
        </div>
      </header>

      <main className="flex-1 overflow-y-auto px-4 py-5">
        <Outlet />
      </main>

      <nav className="flex shrink-0 justify-around border-t border-slate-800 bg-slate-950/95 pb-[env(safe-area-inset-bottom)] backdrop-blur">
        {tabs.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              `flex flex-1 flex-col items-center gap-0.5 py-2.5 text-xs font-medium transition-colors ${
                isActive ? 'text-emerald-400' : 'text-slate-500 hover:text-slate-300'
              }`
            }
          >
            <Icon className="h-5 w-5" />
            {label}
          </NavLink>
        ))}
      </nav>
    </div>
  )
}
