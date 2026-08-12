import { useRef, useState, type ChangeEvent } from 'react'
import { Camera, PenLine, Plus, Sparkles, Trash2 } from 'lucide-react'
import { analyzeMealPhoto, mealTotals } from '../lib/mealAI'
import { defaultMealSlot, nowHHMM, todayISODate } from '../lib/time'
import { uid } from '../lib/stats'
import { useNutrition } from '../context/NutritionContext'
import type { FoodItem, MealSlot } from '../types'

type Step = 'choose' | 'scanning' | 'review'

const SLOTS: MealSlot[] = ['Breakfast', 'Lunch', 'Dinner', 'Snack']

function blankItem(): FoodItem {
  return { id: uid(), name: '', calories: 0, proteinG: 0, carbsG: 0, fatG: 0 }
}

export default function AddMealFlow({ onDone }: { onDone: () => void }) {
  const { addMeal } = useNutrition()
  const fileInputRef = useRef<HTMLInputElement>(null)

  const [step, setStep] = useState<Step>('choose')
  const [source, setSource] = useState<'photo' | 'manual'>('manual')
  const [photo, setPhoto] = useState<string | undefined>()
  const [confidence, setConfidence] = useState<number | undefined>()
  const [name, setName] = useState('')
  const [slot, setSlot] = useState<MealSlot>(defaultMealSlot())
  const [items, setItems] = useState<FoodItem[]>([blankItem()])

  function startManual() {
    setSource('manual')
    setName('')
    setItems([blankItem()])
    setPhoto(undefined)
    setConfidence(undefined)
    setStep('review')
  }

  function openCamera() {
    fileInputRef.current?.click()
  }

  async function handlePhotoSelected(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return

    const reader = new FileReader()
    reader.onload = async () => {
      const dataUrl = reader.result as string
      setSource('photo')
      setPhoto(dataUrl)
      setStep('scanning')
      const result = await analyzeMealPhoto(dataUrl)
      setName(result.name)
      setItems(result.items)
      setConfidence(result.confidence)
      setStep('review')
    }
    reader.readAsDataURL(file)
  }

  function updateItem(id: string, field: keyof FoodItem, value: string) {
    setItems((prev) =>
      prev.map((item) =>
        item.id === id
          ? { ...item, [field]: field === 'name' ? value : Number(value) || 0 }
          : item,
      ),
    )
  }

  function removeItem(id: string) {
    setItems((prev) => (prev.length > 1 ? prev.filter((item) => item.id !== id) : prev))
  }

  function save() {
    const trimmedName = name.trim() || 'Meal'
    const validItems = items.filter((item) => item.name.trim().length > 0)
    if (validItems.length === 0) return

    addMeal({
      id: uid(),
      date: todayISODate(),
      time: nowHHMM(),
      slot,
      name: trimmedName,
      photo,
      items: validItems,
      source,
      aiConfidence: confidence,
    })
    onDone()
  }

  const totals = mealTotals(items)

  return (
    <div className="flex flex-col gap-4">
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        capture="environment"
        className="hidden"
        onChange={handlePhotoSelected}
      />

      {step === 'choose' && (
        <div className="flex flex-col gap-3 py-2">
          <button
            type="button"
            onClick={openCamera}
            className="flex items-center gap-3 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-4 text-left hover:bg-emerald-500/15"
          >
            <div className="rounded-full bg-emerald-500/20 p-2.5">
              <Camera className="h-5 w-5 text-emerald-400" />
            </div>
            <div>
              <p className="font-semibold text-white">Scan with camera</p>
              <p className="text-sm text-slate-400">Snap a photo and let AI estimate the macros.</p>
            </div>
          </button>
          <button
            type="button"
            onClick={startManual}
            className="flex items-center gap-3 rounded-xl border border-slate-800 bg-slate-800/40 px-4 py-4 text-left hover:bg-slate-800/70"
          >
            <div className="rounded-full bg-slate-700/50 p-2.5">
              <PenLine className="h-5 w-5 text-slate-300" />
            </div>
            <div>
              <p className="font-semibold text-white">Add manually</p>
              <p className="text-sm text-slate-400">Enter the meal and macros yourself.</p>
            </div>
          </button>
        </div>
      )}

      {step === 'scanning' && (
        <div className="flex flex-col items-center gap-4 py-4">
          <div className="relative h-56 w-full max-w-xs overflow-hidden rounded-xl border border-slate-800">
            {photo && <img src={photo} alt="Captured meal" className="h-full w-full object-cover" />}
            <div className="absolute inset-0 bg-slate-950/30" />
            <div className="absolute inset-x-0 h-1 bg-emerald-400/80 shadow-[0_0_12px_2px_rgba(16,185,129,0.7)] animate-scan-line" />
          </div>
          <div className="flex items-center gap-2 text-emerald-400">
            <Sparkles className="h-4 w-4 animate-pulse" />
            <p className="text-sm font-medium">Analyzing your meal…</p>
          </div>
          <p className="text-xs text-slate-500">Detecting foods and estimating calories, protein, carbs &amp; fat.</p>
        </div>
      )}

      {step === 'review' && (
        <div className="flex flex-col gap-4">
          {photo && (
            <div className="overflow-hidden rounded-xl border border-slate-800">
              <img src={photo} alt="Meal" className="h-40 w-full object-cover" />
            </div>
          )}

          {confidence !== undefined && (
            <div className="flex items-center gap-1.5 self-start rounded-full bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-400">
              <Sparkles className="h-3.5 w-3.5" />
              AI detected · {Math.round(confidence * 100)}% confidence
            </div>
          )}

          <label className="flex flex-col gap-1 text-sm text-slate-300">
            Meal name
            <input value={name} onChange={(e) => setName(e.target.value)} className="input" placeholder="e.g. Chicken & rice bowl" />
          </label>

          <label className="flex flex-col gap-1 text-sm text-slate-300">
            Meal time
            <select value={slot} onChange={(e) => setSlot(e.target.value as MealSlot)} className="input">
              {SLOTS.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </label>

          <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-slate-300">Detected items</span>
              <button
                type="button"
                onClick={() => setItems((prev) => [...prev, blankItem()])}
                className="flex items-center gap-1 text-sm text-emerald-400 hover:underline"
              >
                <Plus className="h-3.5 w-3.5" /> Add item
              </button>
            </div>
            {items.map((item) => (
              <div key={item.id} className="rounded-lg border border-slate-800 p-3">
                <div className="mb-2 flex items-center gap-2">
                  <input
                    value={item.name}
                    onChange={(e) => updateItem(item.id, 'name', e.target.value)}
                    className="input flex-1"
                    placeholder="Food item"
                  />
                  <button
                    type="button"
                    onClick={() => removeItem(item.id)}
                    className="text-slate-500 hover:text-red-400"
                    aria-label="Remove item"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
                <div className="grid grid-cols-4 gap-2">
                  <NumberField label="kcal" value={item.calories} onChange={(v) => updateItem(item.id, 'calories', v)} />
                  <NumberField label="Protein g" value={item.proteinG} onChange={(v) => updateItem(item.id, 'proteinG', v)} />
                  <NumberField label="Carbs g" value={item.carbsG} onChange={(v) => updateItem(item.id, 'carbsG', v)} />
                  <NumberField label="Fat g" value={item.fatG} onChange={(v) => updateItem(item.id, 'fatG', v)} />
                </div>
              </div>
            ))}
          </div>

          <div className="flex items-center justify-between rounded-lg bg-slate-800/50 px-4 py-3 text-sm">
            <span className="text-slate-400">Total</span>
            <span className="font-semibold text-white">
              {Math.round(totals.calories)} kcal · P{Math.round(totals.proteinG)} C{Math.round(totals.carbsG)} F
              {Math.round(totals.fatG)}
            </span>
          </div>

          <button
            type="button"
            onClick={save}
            className="rounded-md bg-emerald-500 px-5 py-2.5 font-semibold text-slate-950 hover:bg-emerald-400"
          >
            Save meal
          </button>
        </div>
      )}
    </div>
  )
}

function NumberField({
  label,
  value,
  onChange,
}: {
  label: string
  value: number
  onChange: (value: string) => void
}) {
  return (
    <label className="flex flex-col gap-0.5 text-[11px] text-slate-500">
      {label}
      <input
        type="number"
        min={0}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="input px-2 py-1 text-sm"
      />
    </label>
  )
}
