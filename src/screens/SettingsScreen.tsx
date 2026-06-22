import { useMemo, useState } from 'react'
import {
  APP_ABOUT,
  APP_NAME,
  APP_TAGLINE,
  APP_VERSION,
  EXPORT_BODY,
  EXPORT_DOWNLOAD,
  EXPORT_LOCKED,
  EXPORT_SECTION_LABEL,
  EXPORT_TITLE,
  NAV_SETTINGS,
  PRO_BENEFIT_BREWS,
  PRO_BENEFIT_EXPORT,
  PRO_BODY,
  PRO_DONE_BODY,
  PRO_DONE_TITLE,
  PRO_FREE_LIMITS,
  PRO_RESTORE,
  PRO_SECTION_LABEL,
  PRO_UNAVAILABLE,
  PRO_UNLOCK,
  SETTINGS_ABOUT_TITLE,
  SETTINGS_PRIVACY_BODY,
  SETTINGS_PRIVACY_TITLE,
  SETTINGS_VERSION_LABEL,
} from '../copy'
import { generateBrewsCsv } from '../logic/csv'
import { canExportData } from '../purchase/entitlements'
import type { AppData } from '../state/useAppData'

type SettingsScreenProps = {
  data: AppData
}

export default function SettingsScreen({ data }: SettingsScreenProps) {
  const { brews, beans, unlocked, unlockPro, restorePurchase } = data
  const [proMessage, setProMessage] = useState('')

  const exportAllowed = canExportData(unlocked)

  const csv = useMemo(() => generateBrewsCsv(brews, beans), [brews, beans])

  function handleUnlock() {
    setProMessage('')
    void unlockPro().then((result) => {
      if (result !== 'granted') {
        setProMessage(PRO_UNAVAILABLE)
      }
    })
  }

  function handleRestore() {
    setProMessage('')
    void restorePurchase().then((result) => {
      if (result !== 'granted') {
        setProMessage(PRO_UNAVAILABLE)
      }
    })
  }

  function downloadCsv() {
    if (!exportAllowed) {
      return
    }
    if (typeof document === 'undefined') {
      return
    }
    if (typeof URL === 'undefined' || typeof URL.createObjectURL !== 'function') {
      return
    }

    const blob = new Blob([csv], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const anchor = document.createElement('a')
    anchor.href = url
    anchor.download = 'tare-brews.csv'
    anchor.click()
    URL.revokeObjectURL(url)
  }

  return (
    <section className="screen settings-screen">
      <h2 className="screen-title">{NAV_SETTINGS}</h2>

      <div className="about-card">
        <span className="about-name">{APP_NAME}</span>
        <span className="about-tagline">{APP_TAGLINE}</span>
      </div>

      <div className="settings-group">
        <span className="section-label">{PRO_SECTION_LABEL}</span>
        {unlocked ? (
          <div className="pro-done">
            <span className="pro-done-title">{PRO_DONE_TITLE}</span>
            <p className="pro-done-body">{PRO_DONE_BODY}</p>
          </div>
        ) : (
          <div className="pro-offer">
            <p className="pro-body">{PRO_BODY}</p>
            <ul className="pro-benefits">
              <li className="pro-benefit">{PRO_BENEFIT_BREWS}</li>
              <li className="pro-benefit">{PRO_BENEFIT_EXPORT}</li>
            </ul>
            <span className="pro-free-note num">{PRO_FREE_LIMITS}</span>
            <div className="pro-actions">
              <button type="button" className="action-primary" onClick={handleUnlock}>
                {PRO_UNLOCK}
              </button>
              <button type="button" className="action-secondary" onClick={handleRestore}>
                {PRO_RESTORE}
              </button>
            </div>
            {proMessage.length > 0 ? <p className="locked-note">{proMessage}</p> : null}
          </div>
        )}
      </div>

      <div className="settings-group">
        <span className="section-label">{EXPORT_SECTION_LABEL}</span>
        <div className="rule">
          <span className="rule-label">{EXPORT_TITLE}</span>
          <span className="rule-line" />
          <span className="rule-label num">{brews.length}</span>
        </div>
        <p className="settings-body">{EXPORT_BODY}</p>
        <button
          type="button"
          className="action-secondary export-button"
          disabled={!exportAllowed}
          onClick={downloadCsv}
        >
          {EXPORT_DOWNLOAD}
        </button>
        {exportAllowed ? null : <p className="locked-note">{EXPORT_LOCKED}</p>}
      </div>

      <div className="settings-group">
        <span className="section-label">{SETTINGS_ABOUT_TITLE}</span>
        <p className="settings-body">{APP_ABOUT}</p>
      </div>

      <div className="settings-group">
        <span className="section-label">{SETTINGS_PRIVACY_TITLE}</span>
        <p className="settings-body">{SETTINGS_PRIVACY_BODY}</p>
      </div>

      <div className="settings-group">
        <div className="version-row">
          <span className="settings-label-inline">{SETTINGS_VERSION_LABEL}</span>
          <span className="num">{APP_VERSION}</span>
        </div>
      </div>
    </section>
  )
}
