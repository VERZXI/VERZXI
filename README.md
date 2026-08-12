# PulseFit

An AI-assisted fitness app for logging workouts, planning meals and training ahead of time, and visualizing progress over time.

## Features

- **Greeting splash** — every time the app opens, an animated screen greets you based on the time of day (morning, afternoon, evening, night).
- **Home** — streak, weekly goal progress, today's nutrition rings, and recent workouts at a glance.
- **Meals** — log meals manually, or snap a photo and let AI estimate calories, protein, carbs and fat. Daily macro rings track progress against your targets.
- **Workouts** — log a workout from the exercise library, browse history, chart progress per exercise, and manage a custom exercise library.
- **Weekly plan** — schedule workouts and meals per day of the week; mark a planned workout as done to log it in one tap.
- **Profile** — set your name/avatar (used in the greeting), weekly workout goal, and daily nutrition targets.

All data is stored locally in the browser (`localStorage`) — no backend or account required.

### About the AI meal scan

Meal-photo analysis runs entirely client-side as a deterministic stand-in for a real vision model: it samples the photo's dominant color to pick a plausible meal from a small food library, then perturbs the macros per-photo (`src/lib/mealAI.ts`). A production build would replace this with a call to a vision-capable model that returns real food recognition and macro estimates.

## Stack

React + TypeScript + Vite, Tailwind CSS, React Router, and Recharts.

## Getting started

```bash
npm install
npm run dev
```

Then open the printed local URL in your browser (best viewed at mobile widths).

## Build

```bash
npm run build
```
