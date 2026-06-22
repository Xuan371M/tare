import { useMemo, useState } from 'react'
import TickMeter from '../components/TickMeter'
import {
  ACTION_BACK,
  ACTION_CANCEL,
  ACTION_CONFIRM_DELETE,
  ACTION_DELETE,
  ACTION_EDIT,
  BEAN_BREWS_EMPTY,
  BEAN_BREWS_TITLE,
  BEAN_DETAIL_TITLE,
  BEAN_PROFILE_LABEL,
  CONFIRM_DELETE_BEAN,
  FIELD_NOTES,
  FIELD_ORIGIN,
  FIELD_PROCESS,
  FIELD_ROAST_DATE,
  FIELD_ROAST_LEVEL,
  FIELD_ROASTER,
} from '../copy'
import { formatClock, methodLabel, roastLevelLabel } from '../logic/format'
import { formatRatio } from '../logic/ratio'
import type { AppData } from '../state/useAppData'
import type { Bean } from '../storage/types'

type BeanDetailScreenProps = {
  data: AppData
  bean: Bean
  onEdit: () => void
  onBack: () => void
  onDeleted: () => void
  onOpenBrew: (id: string) => void
}

export default function BeanDetailScreen({
  data,
  bean,
  onEdit,
  onBack,
  onDeleted,
  onOpenBrew,
}: BeanDetailScreenProps) {
  const { brews, removeBean } = data
  const [confirming, setConfirming] = useState(false)

  const beanBrews = useMemo(
    () => brews.filter((brew) => brew.beanId === bean.id),
    [brews, bean.id],
  )

  async function handleDelete() {
    await removeBean(bean.id)
    onDeleted()
  }

  return (
    <section className="screen detail-screen">
      <div className="detail-top">
        <button type="button" className="link-back" onClick={onBack}>
          {ACTION_BACK}
        </button>
        <h2 className="screen-title">{BEAN_DETAIL_TITLE}</h2>
      </div>

      <div className="bean-hero">
        <span className="bean-hero-name">{bean.name}</span>
        <span className="bean-hero-roaster">{bean.roaster}</span>
      </div>

      <div className="rule">
        <span className="rule-label">{BEAN_PROFILE_LABEL}</span>
        <span className="rule-line" />
      </div>

      <dl className="detail-list">
        <div className="detail-row">
          <dt>{FIELD_ROASTER}</dt>
          <dd>{bean.roaster}</dd>
        </div>
        {bean.origin !== undefined ? (
          <div className="detail-row">
            <dt>{FIELD_ORIGIN}</dt>
            <dd>{bean.origin}</dd>
          </div>
        ) : null}
        {bean.process !== undefined ? (
          <div className="detail-row">
            <dt>{FIELD_PROCESS}</dt>
            <dd>{bean.process}</dd>
          </div>
        ) : null}
        {bean.roastLevel !== undefined ? (
          <div className="detail-row">
            <dt>{FIELD_ROAST_LEVEL}</dt>
            <dd>{roastLevelLabel(bean.roastLevel)}</dd>
          </div>
        ) : null}
        {bean.roastDate !== undefined ? (
          <div className="detail-row">
            <dt>{FIELD_ROAST_DATE}</dt>
            <dd className="num">{bean.roastDate}</dd>
          </div>
        ) : null}
        {bean.notes !== undefined ? (
          <div className="detail-row">
            <dt>{FIELD_NOTES}</dt>
            <dd>{bean.notes}</dd>
          </div>
        ) : null}
      </dl>

      <div className="bean-brews">
        <span className="section-label">{BEAN_BREWS_TITLE}</span>
        {beanBrews.length === 0 ? (
          <p className="empty-body">{BEAN_BREWS_EMPTY}</p>
        ) : (
          <ul className="brew-list">
            {beanBrews.map((brew) => {
              const ratio = formatRatio(brew.doseG, brew.yieldG)
              const time = brew.timeSec !== undefined ? formatClock(brew.timeSec) : null
              return (
                <li key={brew.id}>
                  <button type="button" className="brew-row" onClick={() => onOpenBrew(brew.id)}>
                    <div className="brew-row-method">
                      <span className="brew-method">{methodLabel(brew.method)}</span>
                    </div>
                    <div className="brew-row-figures">
                      <span className="brew-ratio num">{ratio}</span>
                      {time !== null ? (
                        <span className="brew-figure">
                          <span className="brew-figure-key">t</span>
                          <span className="brew-time num">{time}</span>
                        </span>
                      ) : null}
                    </div>
                    {brew.rating !== undefined ? (
                      <span className="brew-row-rating">
                        <TickMeter value={brew.rating} />
                      </span>
                    ) : null}
                  </button>
                </li>
              )
            })}
          </ul>
        )}
      </div>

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
          <p>{CONFIRM_DELETE_BEAN}</p>
          <button type="button" className="link-back" onClick={() => setConfirming(false)}>
            {ACTION_CANCEL}
          </button>
        </div>
      ) : null}
    </section>
  )
}
