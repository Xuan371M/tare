import {
  APP_ABOUT,
  APP_NAME,
  APP_TAGLINE,
  APP_VERSION,
  NAV_SETTINGS,
  SETTINGS_ABOUT_TITLE,
  SETTINGS_PRIVACY_BODY,
  SETTINGS_PRIVACY_TITLE,
  SETTINGS_VERSION_LABEL,
} from '../copy'

export default function SettingsScreen() {
  return (
    <section className="screen settings-screen">
      <h2 className="screen-title">{NAV_SETTINGS}</h2>

      <div className="about-card">
        <span className="about-name">{APP_NAME}</span>
        <span className="about-tagline">{APP_TAGLINE}</span>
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
