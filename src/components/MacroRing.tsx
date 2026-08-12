export function MacroRing({
  label,
  value,
  goal,
  unit,
  color,
  size = 76,
}: {
  label: string
  value: number
  goal: number
  unit: string
  color: string
  size?: number
}) {
  const strokeWidth = size >= 120 ? 10 : 6
  const radius = size / 2 - strokeWidth
  const circumference = 2 * Math.PI * radius
  const pct = goal > 0 ? Math.min(1, Math.max(0, value / goal)) : 0
  const offset = circumference * (1 - pct)

  return (
    <div className="flex flex-col items-center gap-1.5">
      <div className="relative" style={{ width: size, height: size }}>
        <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90">
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            strokeWidth={strokeWidth}
            className="stroke-slate-800"
            fill="none"
          />
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            strokeWidth={strokeWidth}
            fill="none"
            stroke={color}
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            className="transition-[stroke-dashoffset] duration-700 ease-out"
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className={`font-bold text-white ${size >= 120 ? 'text-2xl' : 'text-sm'}`}>
            {Math.round(value)}
          </span>
          {size >= 120 && <span className="text-xs text-slate-400">/ {goal} {unit}</span>}
        </div>
      </div>
      <span className="text-xs font-medium text-slate-400">{label}</span>
      {size < 120 && (
        <span className="text-[11px] text-slate-500">
          {Math.round(value)}/{goal}
          {unit}
        </span>
      )}
    </div>
  )
}
