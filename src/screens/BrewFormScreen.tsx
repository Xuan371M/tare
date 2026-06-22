import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import RatioDial from '../components/RatioDial'
import BrewTimer from '../components/BrewTimer'
import {
  ACTION_CANCEL,
  ACTION_SAVE,
  BREW_EDIT_TITLE,
  BREW_NEW_TITLE,
  DIAL_IN_LABEL,
  FIELD_BEAN,
  FIELD_DOSE,
  FIELD_GRIND,
  FIELD_METHOD,
  FIELD_RATING,
  FIELD_TAGS,
  FIELD_TASTE,
  FIELD_TIME,
  FIELD_WATER_TEMP,
  FIELD_YIELD,
  PLACEHOLDER_GRIND,
  PLACEHOLDER_TAGS,
  PLACEHOLDER_TASTE_NOTES,
  RATING_UNSET,
  RATIO_DIAL_HINT,
  RATIO_DIAL_LABEL,
  TASTE_BALANCED,
  TASTE_BITTER,
  TASTE_SOUR,
  TASTE_UNSET,
  TIMER_SECTION_LABEL,
} from '../copy'
import { dialRange, roundRatio } from '../logic/dialGeometry'
import { dialInSuggestion } from '../logic/dialin'
import { formatClock, joinTags, parseClock, parseTags, tasteFromNotes } from '../logic/format'
import { categoryFor, presetFor } from '../logic/presets'
import { ratio, yieldFromRatio } from '../logic/ratio'
import type { AppData, NewBrew } from '../state/useAppData'
import { BREW_METHODS, type Brew, type BrewMethod, type TasteNote } from '../storage/types'

type BrewFormScreenProps = {
  data: AppData
  brew: Brew | null
  onDone: (savedId: string | null) => void
  onCancel: () => void
}

type TasteChoice = TasteNote | 'unset'

const TASTE_OPTIONS: { value: TasteChoice; label: string }[] = [
  { value: 'unset', label: TASTE_UNSET },
  { value: 'sour', label: TASTE_SOUR },
  { value: 'balanced', label: TASTE_BALANCED },
  { value: 'bitter', label: TASTE_BITTER },
]

const RATING_OPTIONS = [1, 2, 3, 4, 5]

const TASTE_KEYWORDS = ['sour', 'balanced', 'bitter']

function motionAllowed(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false
  }
  return !window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

function stripTasteKeyword(notes: string | undefined): string {
  if (notes === undefined) {
    return ''
  }

  const lowered = notes.toLowerCase()

  for (const keyword of TASTE_KEYWORDS) {
    if (lowered.startsWith(keyword)) {
      let rest = notes.slice(keyword.length)
      if (rest.startsWith('.')) {
        rest = rest.slice(1)
      }
      return rest.trimStart()
    }
  }

  return notes
}

function composeTasteNotes(choice: TasteChoice, freeText: string): string | undefined {
  const trimmed = freeText.trim()

  if (choice === 'unset') {
    return trimmed.length === 0 ? undefined : trimmed
  }

  if (trimmed.length === 0) {
    return choice
  }

  return `${choice}. ${trimmed}`
}

export default function BrewFormScreen({ data, brew, onDone, onCancel }: BrewFormScreenProps) {
  const { beans, settings, createBrew, editBrew } = data
  const isEditing = brew !== null

  const initialMethod: BrewMethod = brew?.method ?? settings.defaultMethod
  const initialBeanId = brew?.beanId ?? beans[0]?.id ?? ''
  const initialTaste: TasteChoice = tasteFromNotes(brew?.tasteNotes) ?? 'unset'
  const initialCategory = categoryFor(initialMethod)
  const initialRatio =
    brew !== null && brew.doseG > 0 && brew.yieldG > 0
      ? roundRatio(ratio(brew.doseG, brew.yieldG), initialCategory)
      : roundRatio(presetFor(initialMethod).defaultRatio, initialCategory)

  const [beanId, setBeanId] = useState(initialBeanId)
  const [method, setMethod] = useState<BrewMethod>(initialMethod)
  const [ratioValue, setRatioValue] = useState(initialRatio)
  const [doseText, setDoseText] = useState(brew !== null ? `${brew.doseG}` : '')
  const [yieldText, setYieldText] = useState(brew !== null ? `${brew.yieldG}` : '')
  const [grind, setGrind] = useState(brew?.grind ?? '')
  const [waterTempText, setWaterTempText] = useState(
    brew?.waterTempC !== undefined ? `${brew.waterTempC}` : '',
  )
  const [timeText, setTimeText] = useState(
    brew?.timeSec !== undefined ? formatClock(brew.timeSec) : '',
  )
  const [taste, setTaste] = useState<TasteChoice>(initialTaste)
  const [tasteText, setTasteText] = useState(stripTasteKeyword(brew?.tasteNotes))
  const [rating, setRating] = useState<number | null>(brew?.rating ?? null)
  const [tagsText, setTagsText] = useState(brew !== null ? joinTags(brew.tags) : '')
  const [saving, setSaving] = useState(false)
  const [taring, setTaring] = useState(() => !isEditing && motionAllowed())
  const settleRef = useRef(taring)

  useEffect(() => {
    if (!settleRef.current) {
      return
    }
    settleRef.current = false

    const id = window.setTimeout(() => {
      setTaring(false)
    }, 90)

    return () => {
      window.clearTimeout(id)
    }
  }, [])

  const doseValue = Number(doseText)
  const yieldValue = Number(yieldText)
  const hasDose = doseText.trim().length > 0 && Number.isFinite(doseValue) && doseValue > 0
  const hasYield = yieldText.trim().length > 0 && Number.isFinite(yieldValue) && yieldValue > 0

  const category = categoryFor(method)

  const formatYield = useCallback((value: number) => {
    return `${Math.round(value * 10) / 10}`
  }, [])

  const handleRatioChange = useCallback(
    (next: number) => {
      setRatioValue(next)
      if (hasDose) {
        setYieldText(formatYield(yieldFromRatio(doseValue, next)))
      }
    },
    [doseValue, formatYield, hasDose],
  )

  const handleDoseChange = useCallback(
    (text: string) => {
      setDoseText(text)
      const nextDose = Number(text)
      if (text.trim().length > 0 && Number.isFinite(nextDose) && nextDose > 0) {
        setYieldText(formatYield(yieldFromRatio(nextDose, ratioValue)))
      }
    },
    [formatYield, ratioValue],
  )

  const handleYieldChange = useCallback(
    (text: string) => {
      setYieldText(text)
      const nextYield = Number(text)
      if (
        hasDose &&
        text.trim().length > 0 &&
        Number.isFinite(nextYield) &&
        nextYield > 0
      ) {
        setRatioValue(roundRatio(ratio(doseValue, nextYield), category))
      }
    },
    [category, doseValue, hasDose],
  )

  const handleMethodChange = useCallback(
    (nextMethod: BrewMethod) => {
      setMethod(nextMethod)
      const nextCategory = categoryFor(nextMethod)
      const snapped = roundRatio(ratioValue, nextCategory)
      setRatioValue(snapped)
      if (hasDose) {
        setYieldText(formatYield(yieldFromRatio(doseValue, snapped)))
      }
    },
    [doseValue, formatYield, hasDose, ratioValue],
  )

  const handleTimerFinish = useCallback((totalSec: number) => {
    setTimeText(formatClock(totalSec))
  }, [])

  const parsedTime = parseClock(timeText)
  const tasteNote: TasteNote | undefined = taste === 'unset' ? undefined : taste
  const showDialIn = parsedTime !== null || tasteNote !== undefined

  const dialIn = useMemo(() => {
    if (!showDialIn) {
      return ''
    }
    return dialInSuggestion(method, parsedTime ?? 0, tasteNote)
  }, [showDialIn, method, parsedTime, tasteNote])

  const canSave = beanId.length > 0 && hasDose && hasYield && !saving

  async function handleSave() {
    if (!canSave) {
      return
    }

    setSaving(true)

    const tempValue = Number(waterTempText)
    const hasTemp = waterTempText.trim().length > 0 && Number.isFinite(tempValue)

    const payload: NewBrew = {
      beanId,
      method,
      doseG: doseValue,
      yieldG: yieldValue,
      grind: grind.trim().length > 0 ? grind.trim() : undefined,
      waterTempC: hasTemp ? tempValue : undefined,
      timeSec: parsedTime ?? undefined,
      tasteNotes: composeTasteNotes(taste, tasteText),
      rating: rating ?? undefined,
      tags: parseTags(tagsText),
    }

    if (isEditing && brew !== null) {
      await editBrew(brew.id, payload)
      onDone(brew.id)
      return
    }

    const created = await createBrew(payload)
    onDone(created?.id ?? null)
  }

  return (
    <section className="screen form-screen">
      <h2 className="screen-title">{isEditing ? BREW_EDIT_TITLE : BREW_NEW_TITLE}</h2>

      <div className="instr-panel">
        <div className="rule">
          <span className="rule-label">{RATIO_DIAL_LABEL}</span>
          <span className="rule-line" />
        </div>
        <RatioDial
          category={category}
          ratioValue={taring ? dialRange(category).min : ratioValue}
          doseG={hasDose ? doseValue : 0}
          onChange={handleRatioChange}
        />
        <span className="dial-block-hint">{RATIO_DIAL_HINT}</span>
      </div>

      <label className="field">
        <span className="field-label">{FIELD_BEAN}</span>
        <select
          className="field-select"
          value={beanId}
          onChange={(event) => setBeanId(event.target.value)}
        >
          {beans.map((bean) => (
            <option key={bean.id} value={bean.id}>
              {bean.roaster} {bean.name}
            </option>
          ))}
        </select>
      </label>

      <label className="field">
        <span className="field-label">{FIELD_METHOD}</span>
        <select
          className="field-select"
          value={method}
          onChange={(event) => handleMethodChange(event.target.value as BrewMethod)}
        >
          {BREW_METHODS.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
      </label>

      <div className="field-pair">
        <label className="field">
          <span className="field-label">{FIELD_DOSE}</span>
          <input
            className="field-input num"
            type="number"
            inputMode="decimal"
            min="0"
            step="0.1"
            value={doseText}
            onChange={(event) => handleDoseChange(event.target.value)}
          />
        </label>
        <label className="field">
          <span className="field-label">{FIELD_YIELD}</span>
          <input
            className="field-input num"
            type="number"
            inputMode="decimal"
            min="0"
            step="0.1"
            value={yieldText}
            onChange={(event) => handleYieldChange(event.target.value)}
          />
        </label>
      </div>

      <label className="field">
        <span className="field-label">{FIELD_GRIND}</span>
        <input
          className="field-input"
          type="text"
          value={grind}
          placeholder={PLACEHOLDER_GRIND}
          onChange={(event) => setGrind(event.target.value)}
        />
      </label>

      <div className="field-pair">
        <label className="field">
          <span className="field-label">{FIELD_WATER_TEMP}</span>
          <input
            className="field-input num"
            type="number"
            inputMode="numeric"
            min="0"
            step="1"
            value={waterTempText}
            onChange={(event) => setWaterTempText(event.target.value)}
          />
        </label>
        <label className="field">
          <span className="field-label">{FIELD_TIME}</span>
          <input
            className="field-input num"
            type="text"
            inputMode="numeric"
            value={timeText}
            placeholder="0:00"
            onChange={(event) => setTimeText(event.target.value)}
          />
        </label>
      </div>

      <div className="instr-panel">
        <div className="rule">
          <span className="rule-label">{TIMER_SECTION_LABEL}</span>
          <span className="rule-line" />
        </div>
        <BrewTimer key={method} method={method} onFinish={handleTimerFinish} />
      </div>

      <div className="field">
        <span className="field-label">{FIELD_TASTE}</span>
        <div className="segmented">
          {TASTE_OPTIONS.map((option) => (
            <button
              key={option.value}
              type="button"
              className={taste === option.value ? 'segment segment-active' : 'segment'}
              onClick={() => setTaste(option.value)}
            >
              {option.label}
            </button>
          ))}
        </div>
        <input
          className="field-input taste-text"
          type="text"
          value={tasteText}
          placeholder={PLACEHOLDER_TASTE_NOTES}
          onChange={(event) => setTasteText(event.target.value)}
        />
      </div>

      {showDialIn ? (
        <div className="dial-in">
          <span className="dial-in-label">{DIAL_IN_LABEL}</span>
          <p className="dial-in-body">{dialIn}</p>
        </div>
      ) : null}

      <div className="field">
        <span className="field-label">{FIELD_RATING}</span>
        <div className="rating-row">
          <button
            type="button"
            className={
              rating === null
                ? 'rating-chip rating-chip-unset rating-chip-active'
                : 'rating-chip rating-chip-unset'
            }
            onClick={() => setRating(null)}
          >
            {RATING_UNSET}
          </button>
          {RATING_OPTIONS.map((value) => (
            <button
              key={value}
              type="button"
              className={rating === value ? 'rating-chip rating-chip-active num' : 'rating-chip num'}
              onClick={() => setRating(value)}
            >
              {value}
            </button>
          ))}
        </div>
      </div>

      <label className="field">
        <span className="field-label">{FIELD_TAGS}</span>
        <input
          className="field-input"
          type="text"
          value={tagsText}
          placeholder={PLACEHOLDER_TAGS}
          onChange={(event) => setTagsText(event.target.value)}
        />
      </label>

      <div className="form-actions">
        <button type="button" className="action-secondary" onClick={onCancel}>
          {ACTION_CANCEL}
        </button>
        <button
          type="button"
          className="action-primary"
          disabled={!canSave}
          onClick={() => {
            void handleSave()
          }}
        >
          {ACTION_SAVE}
        </button>
      </div>
    </section>
  )
}
