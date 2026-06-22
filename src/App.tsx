import './App.css'
import { APP_NAME, APP_TAGLINE } from './copy'

export default function App() {
  return (
    <div className="app">
      <main className="shell">
        <span className="app-name">{APP_NAME}</span>
        <span className="app-tagline">{APP_TAGLINE}</span>
      </main>
    </div>
  )
}
