import { useMemo } from 'react'
import TickMeter from '../components/TickMeter'
import {
  JOURNAL_EMPTY_ACTION,
  JOURNAL_EMPTY_BODY,
  JOURNAL_EMPTY_TITLE,
  JOURNAL_LOG_LABEL,
  JOURNAL_NO_BEANS_ACTION,
  JOURNAL_NO_BEANS_BODY,
  JOURNAL_NO_BEANS_TITLE,
  JOURNAL_TITLE,
} from '../copy'
import { formatClock, methodLabel } from '../logic/format'
import { formatRatio } from '../logic/ratio'
import type { AppData } from '../state/useAppData'
import type { Brew } from '../storage/types'

type JournalScreenProps = {
  data: AppData
  onOpenBrew: (id: string) => void
  onNewBrew: () => void
  onGoBeans: () => void
}

export default function JournalScreen({ data, onOpenBrew, onNewBrew, onGoBeans }: JournalScreenProps) {
  const { beans, brews } = data

  const beanNameById = useMemo(() => {
    const map = new Map<string, string>()
    for (const bean of beans) {
      map.set(bean.id, `${bean.roaster} ${bean.name}`.trim())
    }
    return map
  }, [beans])

  if (beans.length === 0) {
    return (
      <section className="screen journal-screen">
        <h2 className="screen-title">{JOURNAL_TITLE}</h2>
        <div className="empty">
          <span className="empty-title">{JOURNAL_NO_BEANS_TITLE}</span>
          <p className="empty-body">{JOURNAL_NO_BEANS_BODY}</p>
          <button type="button" className="action-primary" onClick={onGoBeans}>
            {JOURNAL_NO_BEANS_ACTION}
          </button>
        </div>
      </section>
    )
  }

  if (brews.length === 0) {
    return (
      <section className="screen journal-screen">
        <h2 className="screen-title">{JOURNAL_TITLE}</h2>
        <div className="empty">
          <span className="empty-title">{JOURNAL_EMPTY_TITLE}</span>
          <p className="empty-body">{JOURNAL_EMPTY_BODY}</p>
          <button type="button" className="action-primary" onClick={onNewBrew}>
            {JOURNAL_EMPTY_ACTION}
          </button>
        </div>
      </section>
    )
  }

  return (
    <section className="screen journal-screen">
      <h2 className="screen-title">{JOURNAL_TITLE}</h2>
      <div className="rule">
        <span className="rule-label">{JOURNAL_LOG_LABEL}</span>
        <span className="rule-line" />
        <span className="rule-label num">{brews.length}</span>
      </div>
      <ul className="brew-list">
        {brews.map((brew: Brew) => {
          const beanName = beanNameById.get(brew.beanId) ?? ''
          const ratio = formatRatio(brew.doseG, brew.yieldG)
          const time = brew.timeSec !== undefined ? formatClock(brew.timeSec) : null
          return (
            <li key={brew.id}>
              <button type="button" className="brew-row" onClick={() => onOpenBrew(brew.id)}>
                <div className="brew-row-method">
                  <span className="brew-method">{methodLabel(brew.method)}</span>
                  {beanName.length > 0 ? <span className="brew-bean">{beanName}</span> : null}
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
    </section>
  )
}
