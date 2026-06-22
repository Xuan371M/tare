import {
  BEANS_ADD,
  BEANS_EMPTY_BODY,
  BEANS_EMPTY_TITLE,
  BEANS_SHELF_LABEL,
  BEANS_TITLE,
} from '../copy'
import { roastLevelLabel } from '../logic/format'
import type { AppData } from '../state/useAppData'
import type { Bean } from '../storage/types'

type BeansScreenProps = {
  data: AppData
  onOpenBean: (id: string) => void
  onAddBean: () => void
}

export default function BeansScreen({ data, onOpenBean, onAddBean }: BeansScreenProps) {
  const { beans } = data

  return (
    <section className="screen beans-screen">
      <div className="screen-head">
        <h2 className="screen-title">{BEANS_TITLE}</h2>
        <button type="button" className="action-pill" onClick={onAddBean}>
          {BEANS_ADD}
        </button>
      </div>

      {beans.length === 0 ? (
        <div className="empty">
          <span className="empty-title">{BEANS_EMPTY_TITLE}</span>
          <p className="empty-body">{BEANS_EMPTY_BODY}</p>
          <button type="button" className="action-primary" onClick={onAddBean}>
            {BEANS_ADD}
          </button>
        </div>
      ) : (
        <>
          <div className="rule">
            <span className="rule-label">{BEANS_SHELF_LABEL}</span>
            <span className="rule-line" />
            <span className="rule-label num">{beans.length}</span>
          </div>
          <ul className="bean-list">
            {beans.map((bean: Bean) => (
              <li key={bean.id}>
                <button type="button" className="bean-row" onClick={() => onOpenBean(bean.id)}>
                  <span className="bean-name">{bean.name}</span>
                  {bean.roastLevel !== undefined ? (
                    <span className="bean-roast">{roastLevelLabel(bean.roastLevel)}</span>
                  ) : null}
                  <span className="bean-roaster">{bean.roaster}</span>
                  {bean.origin !== undefined && bean.origin.length > 0 ? (
                    <span className="bean-origin">{bean.origin}</span>
                  ) : null}
                </button>
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  )
}
