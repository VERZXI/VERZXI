export type TimeOfDay = 'morning' | 'afternoon' | 'evening' | 'night'

export function getTimeOfDay(date: Date = new Date()): TimeOfDay {
  const hour = date.getHours()
  if (hour >= 5 && hour < 12) return 'morning'
  if (hour >= 12 && hour < 17) return 'afternoon'
  if (hour >= 17 && hour < 21) return 'evening'
  return 'night'
}

const GREETING_LABEL: Record<TimeOfDay, string> = {
  morning: 'Good morning',
  afternoon: 'Good afternoon',
  evening: 'Good evening',
  night: 'Good night',
}

const SUBTITLES: Record<TimeOfDay, string[]> = {
  morning: ["Let's fuel up and get moving.", 'A great day to hit a new PR.', 'Rise, shine, and warm up.'],
  afternoon: ['Keep the momentum going.', 'Perfect time for a training session.', "You've got this."],
  evening: ['Time to log today’s wins.', 'One more push before the day ends.', 'How did today go?'],
  night: ['Rest well, recovery is training too.', 'Wind down and plan tomorrow.', 'Great work today.'],
}

export function getGreeting(name?: string, date: Date = new Date()): string {
  const label = GREETING_LABEL[getTimeOfDay(date)]
  return name ? `${label}, ${name}` : label
}

export function getSubtitle(date: Date = new Date()): string {
  const options = SUBTITLES[getTimeOfDay(date)]
  const dayIndex = date.getDate() % options.length
  return options[dayIndex]
}

export function defaultMealSlot(date: Date = new Date()): 'Breakfast' | 'Lunch' | 'Dinner' | 'Snack' {
  const hour = date.getHours()
  if (hour < 11) return 'Breakfast'
  if (hour < 15) return 'Lunch'
  if (hour < 21) return 'Dinner'
  return 'Snack'
}

export function todayISODate(date: Date = new Date()): string {
  return date.toISOString().slice(0, 10)
}

export function nowHHMM(date: Date = new Date()): string {
  return date.toTimeString().slice(0, 5)
}
