import { useState } from 'react'
import {
  ACTION_CANCEL,
  ACTION_SAVE,
  BEAN_EDIT_TITLE,
  BEAN_NEW_TITLE,
  FIELD_NAME,
  FIELD_NOTES,
  FIELD_ORIGIN,
  FIELD_PROCESS,
  FIELD_ROAST_DATE,
  FIELD_ROAST_LEVEL,
  FIELD_ROASTER,
  PLACEHOLDER_BEAN_NAME,
  PLACEHOLDER_BEAN_NOTES,
  PLACEHOLDER_ORIGIN,
  PLACEHOLDER_PROCESS,
  PLACEHOLDER_ROASTER,
  ROAST_DARK,
  ROAST_LIGHT,
  ROAST_MEDIUM,
  ROAST_MEDIUM_DARK,
  ROAST_MEDIUM_LIGHT,
  ROAST_UNSET,
} from '../copy'
import type { AppData, NewBean } from '../state/useAppData'
import type { Bean, RoastLevel } from '../storage/types'

type BeanFormScreenProps = {
  data: AppData
  bean: Bean | null
  onDone: (savedId: string | null) => void
  onCancel: () => void
}

type RoastChoice = RoastLevel | 'unset'

const ROAST_OPTIONS: { value: RoastChoice; label: string }[] = [
  { value: 'unset', label: ROAST_UNSET },
  { value: 'Light', label: ROAST_LIGHT },
  { value: 'MediumLight', label: ROAST_MEDIUM_LIGHT },
  { value: 'Medium', label: ROAST_MEDIUM },
  { value: 'MediumDark', label: ROAST_MEDIUM_DARK },
  { value: 'Dark', label: ROAST_DARK },
]

export default function BeanFormScreen({ data, bean, onDone, onCancel }: BeanFormScreenProps) {
  const { createBean, editBean } = data
  const isEditing = bean !== null

  const [roaster, setRoaster] = useState(bean?.roaster ?? '')
  const [name, setName] = useState(bean?.name ?? '')
  const [origin, setOrigin] = useState(bean?.origin ?? '')
  const [process, setProcess] = useState(bean?.process ?? '')
  const [roastLevel, setRoastLevel] = useState<RoastChoice>(bean?.roastLevel ?? 'unset')
  const [roastDate, setRoastDate] = useState(bean?.roastDate ?? '')
  const [notes, setNotes] = useState(bean?.notes ?? '')
  const [saving, setSaving] = useState(false)

  const canSave = roaster.trim().length > 0 && name.trim().length > 0 && !saving

  function optionalText(value: string): string | undefined {
    const trimmed = value.trim()
    return trimmed.length === 0 ? undefined : trimmed
  }

  async function handleSave() {
    if (!canSave) {
      return
    }

    setSaving(true)

    const payload: NewBean = {
      roaster: roaster.trim(),
      name: name.trim(),
      origin: optionalText(origin),
      process: optionalText(process),
      roastLevel: roastLevel === 'unset' ? undefined : roastLevel,
      roastDate: optionalText(roastDate),
      notes: optionalText(notes),
    }

    if (isEditing && bean !== null) {
      await editBean(bean.id, payload)
      onDone(bean.id)
      return
    }

    const created = await createBean(payload)
    onDone(created?.id ?? null)
  }

  return (
    <section className="screen form-screen">
      <h2 className="screen-title">{isEditing ? BEAN_EDIT_TITLE : BEAN_NEW_TITLE}</h2>

      <label className="field">
        <span className="field-label">{FIELD_ROASTER}</span>
        <input
          className="field-input"
          type="text"
          value={roaster}
          placeholder={PLACEHOLDER_ROASTER}
          onChange={(event) => setRoaster(event.target.value)}
        />
      </label>

      <label className="field">
        <span className="field-label">{FIELD_NAME}</span>
        <input
          className="field-input"
          type="text"
          value={name}
          placeholder={PLACEHOLDER_BEAN_NAME}
          onChange={(event) => setName(event.target.value)}
        />
      </label>

      <label className="field">
        <span className="field-label">{FIELD_ORIGIN}</span>
        <input
          className="field-input"
          type="text"
          value={origin}
          placeholder={PLACEHOLDER_ORIGIN}
          onChange={(event) => setOrigin(event.target.value)}
        />
      </label>

      <label className="field">
        <span className="field-label">{FIELD_PROCESS}</span>
        <input
          className="field-input"
          type="text"
          value={process}
          placeholder={PLACEHOLDER_PROCESS}
          onChange={(event) => setProcess(event.target.value)}
        />
      </label>

      <div className="field">
        <span className="field-label">{FIELD_ROAST_LEVEL}</span>
        <select
          className="field-select"
          value={roastLevel}
          onChange={(event) => setRoastLevel(event.target.value as RoastChoice)}
        >
          {ROAST_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>

      <label className="field">
        <span className="field-label">{FIELD_ROAST_DATE}</span>
        <input
          className="field-input num"
          type="date"
          value={roastDate}
          onChange={(event) => setRoastDate(event.target.value)}
        />
      </label>

      <label className="field">
        <span className="field-label">{FIELD_NOTES}</span>
        <textarea
          className="field-input field-textarea"
          value={notes}
          placeholder={PLACEHOLDER_BEAN_NOTES}
          onChange={(event) => setNotes(event.target.value)}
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
