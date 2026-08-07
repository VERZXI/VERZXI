# PulseFit

A fitness tracking web app for logging workouts, browsing an exercise library, and visualizing progress over time.

## Features

- **Dashboard** — current streak, weekly goal progress, total workouts/volume, and a 7-day volume chart.
- **Log Workout** — build a workout from the exercise library, add sets with reps/weight, and save it.
- **History** — browse past workouts with expandable set-by-set detail and delete support.
- **Progress** — per-exercise charts of max weight and volume across sessions.
- **Exercises** — browse the built-in exercise library grouped by muscle group, and add custom exercises.

All data is stored locally in the browser (`localStorage`) — no backend or account required.

## Stack

React + TypeScript + Vite, Tailwind CSS, React Router, and Recharts.

## Getting started

```bash
npm install
npm run dev
```

Then open the printed local URL in your browser.

## Build

```bash
npm run build
```
