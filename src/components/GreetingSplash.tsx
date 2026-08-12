import { useEffect, useState } from 'react'
import { Moon, Sun, Sunrise, Sunset } from 'lucide-react'
import { useProfile } from '../context/ProfileContext'
import { getGreeting, getSubtitle, getTimeOfDay, type TimeOfDay } from '../lib/time'

const THEME: Record<
  TimeOfDay,
  { gradient: string; icon: typeof Sun; iconColor: string; glow: string }
> = {
  morning: {
    gradient: 'from-amber-300 via-orange-400 to-rose-400',
    icon: Sunrise,
    iconColor: 'text-amber-100',
    glow: 'bg-amber-200/40',
  },
  afternoon: {
    gradient: 'from-sky-400 via-cyan-400 to-emerald-400',
    icon: Sun,
    iconColor: 'text-white',
    glow: 'bg-sky-200/40',
  },
  evening: {
    gradient: 'from-orange-400 via-rose-500 to-fuchsia-600',
    icon: Sunset,
    iconColor: 'text-orange-100',
    glow: 'bg-rose-300/40',
  },
  night: {
    gradient: 'from-indigo-950 via-slate-900 to-slate-950',
    icon: Moon,
    iconColor: 'text-indigo-200',
    glow: 'bg-indigo-500/30',
  },
}

const AUTO_DISMISS_MS = 3200

export default function GreetingSplash({ onDone }: { onDone: () => void }) {
  const { profile } = useProfile()
  const [leaving, setLeaving] = useState(false)
  const timeOfDay = getTimeOfDay()
  const theme = THEME[timeOfDay]
  const Icon = theme.icon

  useEffect(() => {
    const dismissTimer = setTimeout(() => close(), AUTO_DISMISS_MS)
    return () => clearTimeout(dismissTimer)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  function close() {
    setLeaving(true)
    setTimeout(onDone, 400)
  }

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={close}
      onKeyDown={(e) => e.key === 'Enter' && close()}
      className={`fixed inset-0 z-50 flex cursor-pointer flex-col items-center justify-center overflow-hidden bg-gradient-to-br ${theme.gradient} transition-opacity duration-400 ${
        leaving ? 'pointer-events-none opacity-0' : 'opacity-100'
      }`}
    >
      <div
        className={`absolute -top-24 left-1/2 h-72 w-72 -translate-x-1/2 rounded-full ${theme.glow} blur-3xl animate-splash-pulse`}
      />
      {timeOfDay === 'night' && <Stars />}

      <div className="relative flex flex-col items-center gap-5 px-8 text-center">
        <div className="animate-splash-icon-in">
          <Icon className={`h-16 w-16 ${theme.iconColor} drop-shadow-lg`} strokeWidth={1.5} />
        </div>
        <h1 className="animate-splash-text-in text-3xl font-bold text-white drop-shadow-sm [animation-delay:150ms]">
          {getGreeting(profile.name || undefined)}
        </h1>
        <p className="animate-splash-text-in text-base text-white/85 [animation-delay:280ms]">
          {getSubtitle()}
        </p>
        <span className="animate-splash-text-in mt-2 text-xs uppercase tracking-widest text-white/60 [animation-delay:450ms]">
          Tap to continue
        </span>
      </div>
    </div>
  )
}

function Stars() {
  const stars = Array.from({ length: 24 }, (_, i) => i)
  return (
    <div className="absolute inset-0">
      {stars.map((i) => {
        const top = (i * 37) % 100
        const left = (i * 53) % 100
        const delay = (i % 6) * 0.4
        const size = i % 3 === 0 ? 2 : 1
        return (
          <span
            key={i}
            className="absolute rounded-full bg-white animate-splash-twinkle"
            style={{
              top: `${top}%`,
              left: `${left}%`,
              width: size,
              height: size,
              animationDelay: `${delay}s`,
            }}
          />
        )
      })}
    </div>
  )
}
