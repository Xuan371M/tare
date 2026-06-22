import { useMemo, useState } from 'react'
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
  FIELD_RATIO,
  FIELD_TAGS,
  FIELD_TASTE,
  FIELD_TIME,
  FIELD_WATER_TEMP,
  FIELD_YIELD,
  PLACEHOLDER_GRIND,
  PLACEHOLDER_TAGS,
  PLACEHOLDER_TASTE_NOTES,
  RATING_UNSET,
  TASTE_BALANCED,
  TASTE_BITTER,
  TASTE_SOUR,
  TASTE_UNSET,
} from '../copy'
import { dialInSuggestion } from '../logic/dialin'
import { formatClock, joinTags, parseClock, parseTags, tasteFromNotes } from '../logic/format'
import { presetFor } from '../logic/presets'
import { formatRatio } from '../logic/ratio'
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

  const [beanId, setBeanId] = useState(initialBeanId)
  const [method, setMethod] = useState<BrewMethod>(initialMethod)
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

  const doseValue = Number(doseText)
  const yieldValue = Number(yieldText)
  const hasDose = doseText.trim().length > 0 && Number.isFinite(doseValue) && doseValue > 0
  const hasYield = yieldText.trim().length > 0 && Number.isFinite(yieldValue) && yieldValue > 0

  const ratioText = useMemo(() => {
    if (!hasDose || !hasYield) {
      return formatRatio(0, 0)
    }
    return formatRatio(doseValue, yieldValue)
  }, [hasDose, hasYield, doseValue, yieldValue])

  const parsedTime = parseClock(timeText)
  const tasteNote: TasteNote | undefined = taste === 'unset' ? undefined : taste
  const showDialIn = parsedTime !== null || tasteNote !== undefined

  const dialIn = useMemo(() => {
    if (!showDialIn) {
      return ''
    }
    return dialInSuggestion(method, parsedTime ?? 0, tasteNote)
  }, [showDialIn, method, parsedTime, tasteNote])

  const preset = presetFor(method)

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

      <div className="ratio-readout">
        <span className="ratio-readout-label">{FIELD_RATIO}</span>
        <span className="ratio-readout-value num">{ratioText}</span>
        <span className="ratio-readout-hint">{preset.steps[0]}</span>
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
          onChange={(event) => setMethod(event.target.value as BrewMethod)}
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
            onChange={(event) => setDoseText(event.target.value)}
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
            onChange={(event) => setYieldText(event.target.value)}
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
            className={rating === null ? 'rating-chip rating-chip-active' : 'rating-chip'}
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
