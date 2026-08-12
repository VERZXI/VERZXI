import { uid } from './stats'
import type { FoodItem } from '../types'

/**
 * Lightweight, fully client-side stand-in for a real vision-model API call.
 * It samples the dominant color of the photo to pick a plausible meal
 * template, then perturbs the template's macros deterministically per photo
 * (same photo -> same result). A production build would swap this for a
 * call to a vision-capable model (e.g. Claude) that returns real food
 * recognition + macro estimates.
 */

export interface MealAIResult {
  name: string
  items: FoodItem[]
  confidence: number
}

interface ItemTemplate {
  name: string
  calories: number
  proteinG: number
  carbsG: number
  fatG: number
}

interface MealTemplate {
  name: string
  hue: number
  items: ItemTemplate[]
}

const MEAL_LIBRARY: MealTemplate[] = [
  {
    name: 'Pasta with Tomato Sauce & Meatballs',
    hue: 8,
    items: [
      { name: 'Spaghetti', calories: 280, proteinG: 10, carbsG: 55, fatG: 1.5 },
      { name: 'Tomato sauce', calories: 70, proteinG: 2, carbsG: 12, fatG: 2 },
      { name: 'Beef meatballs', calories: 230, proteinG: 18, carbsG: 6, fatG: 15 },
    ],
  },
  {
    name: 'Grilled Chicken & Rice Bowl',
    hue: 32,
    items: [
      { name: 'Grilled chicken breast', calories: 231, proteinG: 43, carbsG: 0, fatG: 5 },
      { name: 'Steamed white rice', calories: 205, proteinG: 4, carbsG: 45, fatG: 0.4 },
      { name: 'Mixed vegetables', calories: 60, proteinG: 3, carbsG: 12, fatG: 0.5 },
    ],
  },
  {
    name: 'Steak & Sweet Potato',
    hue: 46,
    items: [
      { name: 'Grilled sirloin steak', calories: 320, proteinG: 36, carbsG: 0, fatG: 19 },
      { name: 'Roasted sweet potato', calories: 180, proteinG: 3, carbsG: 41, fatG: 0.2 },
      { name: 'Sauteed greens', calories: 45, proteinG: 3, carbsG: 6, fatG: 1.5 },
    ],
  },
  {
    name: 'Avocado Toast & Eggs',
    hue: 58,
    items: [
      { name: 'Whole grain toast', calories: 160, proteinG: 6, carbsG: 28, fatG: 2.5 },
      { name: 'Avocado', calories: 160, proteinG: 2, carbsG: 9, fatG: 15 },
      { name: 'Fried eggs (2)', calories: 180, proteinG: 13, carbsG: 1, fatG: 14 },
    ],
  },
  {
    name: 'Garden Salad with Grilled Chicken',
    hue: 100,
    items: [
      { name: 'Mixed greens', calories: 25, proteinG: 2, carbsG: 4, fatG: 0.3 },
      { name: 'Grilled chicken', calories: 165, proteinG: 31, carbsG: 0, fatG: 3.6 },
      { name: 'Olive oil dressing', calories: 120, proteinG: 0, carbsG: 1, fatG: 14 },
    ],
  },
  {
    name: 'Veggie Stir-Fry with Tofu',
    hue: 140,
    items: [
      { name: 'Stir-fried vegetables', calories: 110, proteinG: 4, carbsG: 18, fatG: 3 },
      { name: 'Pan-seared tofu', calories: 180, proteinG: 18, carbsG: 4, fatG: 11 },
      { name: 'Jasmine rice', calories: 200, proteinG: 4, carbsG: 44, fatG: 0.4 },
    ],
  },
  {
    name: 'Berry Yogurt Parfait',
    hue: 230,
    items: [
      { name: 'Greek yogurt', calories: 150, proteinG: 20, carbsG: 9, fatG: 4 },
      { name: 'Mixed berries', calories: 60, proteinG: 1, carbsG: 15, fatG: 0.3 },
      { name: 'Granola', calories: 140, proteinG: 3, carbsG: 20, fatG: 5 },
    ],
  },
  {
    name: 'Salmon with Roasted Beets',
    hue: 300,
    items: [
      { name: 'Baked salmon fillet', calories: 280, proteinG: 34, carbsG: 0, fatG: 15 },
      { name: 'Roasted beets', calories: 75, proteinG: 2, carbsG: 17, fatG: 0.2 },
      { name: 'Quinoa', calories: 140, proteinG: 5, carbsG: 24, fatG: 2 },
    ],
  },
]

const DEFAULT_TEMPLATE: MealTemplate = {
  name: 'Home-Cooked Plate',
  hue: -1,
  items: [
    { name: 'Protein portion', calories: 220, proteinG: 30, carbsG: 2, fatG: 10 },
    { name: 'Carb side', calories: 210, proteinG: 4, carbsG: 42, fatG: 2 },
    { name: 'Vegetables', calories: 60, proteinG: 3, carbsG: 11, fatG: 0.5 },
  ],
}

function hashString(str: string): number {
  let hash = 5381
  for (let i = 0; i < str.length; i += 41) {
    hash = (hash * 33) ^ str.charCodeAt(i)
  }
  return hash >>> 0
}

function mulberry32(seed: number) {
  let state = seed
  return function random() {
    state |= 0
    state = (state + 0x6d2b79f5) | 0
    let t = Math.imul(state ^ (state >>> 15), 1 | state)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function rgbToHsl(r: number, g: number, b: number) {
  const rn = r / 255
  const gn = g / 255
  const bn = b / 255
  const max = Math.max(rn, gn, bn)
  const min = Math.min(rn, gn, bn)
  const l = (max + min) / 2
  if (max === min) return { h: 0, s: 0, l }

  const d = max - min
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min)
  let h: number
  switch (max) {
    case rn:
      h = (gn - bn) / d + (gn < bn ? 6 : 0)
      break
    case gn:
      h = (bn - rn) / d + 2
      break
    default:
      h = (rn - gn) / d + 4
  }
  return { h: h * 60, s, l }
}

function loadImage(dataUrl: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => resolve(img)
    img.onerror = () => reject(new Error('image failed to load'))
    img.src = dataUrl
  })
}

/** Circular-mean hue of the photo's saturated pixels, ignoring plate/background whites, blacks and greys. */
async function sampleDominantHue(dataUrl: string): Promise<number | null> {
  try {
    const img = await loadImage(dataUrl)
    const size = 24
    const canvas = document.createElement('canvas')
    canvas.width = size
    canvas.height = size
    const ctx = canvas.getContext('2d')
    if (!ctx) return null
    ctx.drawImage(img, 0, 0, size, size)
    const { data } = ctx.getImageData(0, 0, size, size)

    let sumX = 0
    let sumY = 0
    let weightTotal = 0
    for (let i = 0; i < data.length; i += 4) {
      const { h, s, l } = rgbToHsl(data[i], data[i + 1], data[i + 2])
      if (s < 0.15 || l < 0.08 || l > 0.92) continue
      const rad = (h / 360) * Math.PI * 2
      sumX += Math.cos(rad) * s
      sumY += Math.sin(rad) * s
      weightTotal += s
    }
    if (weightTotal < 0.5) return null
    const angle = Math.atan2(sumY, sumX)
    return ((angle / (Math.PI * 2)) * 360 + 360) % 360
  } catch {
    return null
  }
}

function hueDistance(a: number, b: number): number {
  const d = Math.abs(a - b) % 360
  return d > 180 ? 360 - d : d
}

function pickTemplate(hue: number | null): MealTemplate {
  if (hue === null) return DEFAULT_TEMPLATE
  return MEAL_LIBRARY.reduce((closest, candidate) =>
    hueDistance(candidate.hue, hue) < hueDistance(closest.hue, hue) ? candidate : closest,
  )
}

function jitterItem(template: ItemTemplate, rng: () => number): FoodItem {
  const factor = 0.9 + rng() * 0.2
  return {
    id: uid(),
    name: template.name,
    calories: Math.round(template.calories * factor),
    proteinG: Math.round(template.proteinG * factor * 10) / 10,
    carbsG: Math.round(template.carbsG * factor * 10) / 10,
    fatG: Math.round(template.fatG * factor * 10) / 10,
  }
}

function wait(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

export async function analyzeMealPhoto(dataUrl: string): Promise<MealAIResult> {
  const rng = mulberry32(hashString(dataUrl))
  const [hue] = await Promise.all([sampleDominantHue(dataUrl), wait(1400 + rng() * 900)])
  const template = pickTemplate(hue)
  const items = template.items.map((item) => jitterItem(item, rng))
  const confidence = Math.round((0.78 + rng() * 0.18) * 100) / 100
  return { name: template.name, items, confidence }
}

export function mealTotals(items: FoodItem[]) {
  return items.reduce(
    (totals, item) => ({
      calories: totals.calories + item.calories,
      proteinG: totals.proteinG + item.proteinG,
      carbsG: totals.carbsG + item.carbsG,
      fatG: totals.fatG + item.fatG,
    }),
    { calories: 0, proteinG: 0, carbsG: 0, fatG: 0 },
  )
}
