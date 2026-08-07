import type { Workout } from '../types'

export function workoutVolume(workout: Workout): number {
  return workout.exercises.reduce(
    (total, ex) => total + ex.sets.reduce((s, set) => s + set.reps * set.weight, 0),
    0,
  )
}

export function workoutSetCount(workout: Workout): number {
  return workout.exercises.reduce((total, ex) => total + ex.sets.length, 0)
}

export function startOfWeek(date: Date): Date {
  const d = new Date(date)
  const day = d.getDay()
  const diff = (day + 6) % 7 // Monday as start of week
  d.setDate(d.getDate() - diff)
  d.setHours(0, 0, 0, 0)
  return d
}

export function workoutsThisWeek(workouts: Workout[]): Workout[] {
  const start = startOfWeek(new Date())
  return workouts.filter((w) => new Date(w.date) >= start)
}

export function currentStreak(workouts: Workout[]): number {
  if (workouts.length === 0) return 0
  const days = new Set(
    workouts.map((w) => new Date(w.date).toDateString()),
  )
  let streak = 0
  const cursor = new Date()
  cursor.setHours(0, 0, 0, 0)

  // allow today to be "not yet logged" without breaking the streak
  if (!days.has(cursor.toDateString())) {
    cursor.setDate(cursor.getDate() - 1)
  }

  while (days.has(cursor.toDateString())) {
    streak += 1
    cursor.setDate(cursor.getDate() - 1)
  }
  return streak
}

export function last7Days(): Date[] {
  const days: Date[] = []
  for (let i = 6; i >= 0; i -= 1) {
    const d = new Date()
    d.setHours(0, 0, 0, 0)
    d.setDate(d.getDate() - i)
    days.push(d)
  }
  return days
}

export function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
}

export function uid(): string {
  return Math.random().toString(36).slice(2, 10) + Date.now().toString(36)
}
