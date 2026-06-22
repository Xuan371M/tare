import { useState } from 'react'
import TickMeter from '../components/TickMeter'
import {
  ACTION_BACK,
  ACTION_CANCEL,
  ACTION_CONFIRM_DELETE,
  ACTION_DELETE,
  ACTION_EDIT,
  BREW_DETAIL_TITLE,
  CONFIRM_DELETE_BREW,
  DETAIL_READOUT_LABEL,
  DIAL_IN_LABEL,
  FIELD_BEAN,
  FIELD_DATE,
  FIELD_GRIND,
  FIELD_TAGS,
  FIELD_TASTE,
  GAUGE_KEY_DOSE,
  GAUGE_KEY_RATIO,
  GAUGE_KEY_TEMP,
  GAUGE_KEY_TIME,
  GAUGE_KEY_YIELD,
  UNIT_GRAMS,
} from '../copy'
import { dialInSuggestion } from '../logic/dialin'
import { formatClock, formatDate, methodLabel, tasteFromNotes } from '../logic/format'
import { formatRatio } from '../logic/ratio'
import type { AppData } from '../state/useAppData'
import type { Brew } from '../storage/types'

type BrewDetailScreenProps = {
  data: AppData
  brew: Brew
  onEdit: () => void
  onBack: () => void
  onDeleted: () => void
}

export default function BrewDetailScreen({ data, brew, onEdit, onBack, onDeleted }: BrewDetailScreenProps) {
  const { beans, removeBrew } = data
  const [confirming, setConfirming] = useState(false)

  const bean = beans.find((candidate) => candidate.id === brew.beanId)
  const beanName = bean === undefined ? '' : `${bean.roaster} ${bean.name}`.trim()
  const ratio = formatRatio(brew.doseG, brew.yieldG)
  const tasteNote = tasteFromNotes(brew.tasteNotes)
  const showDialIn = brew.timeSec !== undefined || tasteNote !== undefined
  const dialIn = showDialIn ? dialInSuggestion(brew.method, brew.timeSec ?? 0, tasteNote) : ''

  async function handleDelete() {
    await removeBrew(brew.id)
    onDeleted()
  }

  return (
    <section className="screen detail-screen">
      <div className="detail-top">
        <button type="button" className="link-back" onClick={onBack}>
          {ACTION_BACK}
        </button>
        <h2 className="screen-title">{BREW_DETAIL_TITLE}</h2>
      </div>

      <div className="gauge-cluster">
        <div className="gauge-cluster-top">
          <span className="gauge-method">{methodLabel(brew.method)}</span>
          {brew.rating !== undefined ? (
            <span className="gauge-readout-rating">
              <TickMeter value={brew.rating} size="lg" />
            </span>
          ) : null}
        </div>
        <div className="gauge-cluster-readouts">
          <div className="gauge-readout">
            <span className="gauge-readout-key">{GAUGE_KEY_RATIO}</span>
            <span className="gauge-readout-ratio">{ratio}</span>
          </div>
          <div className="gauge-readout">
            <span className="gauge-readout-key">{GAUGE_KEY_DOSE}</span>
            <span className="gauge-readout-value num">
              {brew.doseG}
              <span className="unit"> {UNIT_GRAMS}</span>
            </span>
          </div>
          <div className="gauge-readout gauge-readout-wide">
            <span className="gauge-readout-key">{GAUGE_KEY_YIELD}</span>
            <span className="gauge-readout-value num">
              {brew.yieldG}
              <span className="unit"> {UNIT_GRAMS}</span>
            </span>
          </div>
          {brew.timeSec !== undefined ? (
            <div className="gauge-readout">
              <span className="gauge-readout-key">{GAUGE_KEY_TIME}</span>
              <span className="gauge-readout-value num">{formatClock(brew.timeSec)}</span>
            </div>
          ) : null}
          {brew.waterTempC !== undefined ? (
            <div className="gauge-readout">
              <span className="gauge-readout-key">{GAUGE_KEY_TEMP}</span>
              <span className="gauge-readout-value num">{brew.waterTempC}</span>
            </div>
          ) : null}
        </div>
      </div>

      <div className="rule">
        <span className="rule-label">{DETAIL_READOUT_LABEL}</span>
        <span className="rule-line" />
      </div>

      <dl className="detail-list">
        <div className="detail-row">
          <dt>{FIELD_BEAN}</dt>
          <dd>{beanName}</dd>
        </div>
        {brew.grind !== undefined ? (
          <div className="detail-row">
            <dt>{FIELD_GRIND}</dt>
            <dd>{brew.grind}</dd>
          </div>
        ) : null}
        {brew.tasteNotes !== undefined ? (
          <div className="detail-row">
            <dt>{FIELD_TASTE}</dt>
            <dd>{brew.tasteNotes}</dd>
          </div>
        ) : null}
        {brew.tags.length > 0 ? (
          <div className="detail-row">
            <dt>{FIELD_TAGS}</dt>
            <dd>{brew.tags.join(', ')}</dd>
          </div>
        ) : null}
        <div className="detail-row">
          <dt>{FIELD_DATE}</dt>
          <dd className="num">{formatDate(brew.createdAt)}</dd>
        </div>
      </dl>

      {showDialIn ? (
        <div className="dial-in">
          <span className="dial-in-label">{DIAL_IN_LABEL}</span>
          <p className="dial-in-body">{dialIn}</p>
        </div>
      ) : null}

      <div className="detail-actions">
        <button type="button" className="action-secondary" onClick={onEdit}>
          {ACTION_EDIT}
        </button>
        {confirming ? (
          <button
            type="button"
            className="action-danger"
            onClick={() => {
              void handleDelete()
            }}
          >
            {ACTION_CONFIRM_DELETE}
          </button>
        ) : (
          <button type="button" className="action-danger-quiet" onClick={() => setConfirming(true)}>
            {ACTION_DELETE}
          </button>
        )}
      </div>

      {confirming ? (
        <div className="confirm-note">
          <p>{CONFIRM_DELETE_BREW}</p>
          <button type="button" className="link-back" onClick={() => setConfirming(false)}>
            {ACTION_CANCEL}
          </button>
        </div>
      ) : null}
    </section>
  )
}
