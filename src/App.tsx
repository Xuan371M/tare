import { useMemo, useState } from 'react'
import './App.css'
import { APP_NAME, APP_TAGLINE, NAV_BEANS, NAV_JOURNAL, NAV_NEW_BREW, NAV_SETTINGS } from './copy'
import BeanDetailScreen from './screens/BeanDetailScreen'
import BeanFormScreen from './screens/BeanFormScreen'
import BeansScreen from './screens/BeansScreen'
import BrewDetailScreen from './screens/BrewDetailScreen'
import BrewFormScreen from './screens/BrewFormScreen'
import JournalScreen from './screens/JournalScreen'
import SettingsScreen from './screens/SettingsScreen'
import { useAppData } from './state/useAppData'

type View =
  | { tab: 'journal'; mode: 'list' }
  | { tab: 'journal'; mode: 'detail'; brewId: string }
  | { tab: 'journal'; mode: 'form'; brewId: string | null }
  | { tab: 'beans'; mode: 'list' }
  | { tab: 'beans'; mode: 'detail'; beanId: string }
  | { tab: 'beans'; mode: 'form'; beanId: string | null }
  | { tab: 'settings'; mode: 'list' }

const JOURNAL_LIST: View = { tab: 'journal', mode: 'list' }
const BEANS_LIST: View = { tab: 'beans', mode: 'list' }
const SETTINGS_LIST: View = { tab: 'settings', mode: 'list' }

export default function App() {
  const data = useAppData()
  const [view, setView] = useState<View>(JOURNAL_LIST)

  const activeBrew = useMemo(() => {
    if (view.tab !== 'journal') {
      return null
    }
    if (view.mode === 'detail') {
      return data.brews.find((brew) => brew.id === view.brewId) ?? null
    }
    if (view.mode === 'form' && view.brewId !== null) {
      return data.brews.find((brew) => brew.id === view.brewId) ?? null
    }
    return null
  }, [view, data.brews])

  const activeBean = useMemo(() => {
    if (view.tab !== 'beans') {
      return null
    }
    if (view.mode === 'detail') {
      return data.beans.find((bean) => bean.id === view.beanId) ?? null
    }
    if (view.mode === 'form' && view.beanId !== null) {
      return data.beans.find((bean) => bean.id === view.beanId) ?? null
    }
    return null
  }, [view, data.beans])

  function startNewBrew() {
    if (data.beans.length === 0) {
      setView(BEANS_LIST)
      return
    }
    setView({ tab: 'journal', mode: 'form', brewId: null })
  }

  function renderContent() {
    if (view.tab === 'journal') {
      if (view.mode === 'form') {
        return (
          <BrewFormScreen
            data={data}
            brew={activeBrew}
            onCancel={() => {
              if (activeBrew !== null) {
                setView({ tab: 'journal', mode: 'detail', brewId: activeBrew.id })
                return
              }
              setView(JOURNAL_LIST)
            }}
            onDone={(savedId) => {
              if (savedId !== null) {
                setView({ tab: 'journal', mode: 'detail', brewId: savedId })
                return
              }
              setView(JOURNAL_LIST)
            }}
          />
        )
      }

      if (view.mode === 'detail') {
        if (activeBrew === null) {
          return (
            <JournalScreen
              data={data}
              onOpenBrew={(id) => setView({ tab: 'journal', mode: 'detail', brewId: id })}
              onNewBrew={startNewBrew}
              onGoBeans={() => setView(BEANS_LIST)}
            />
          )
        }
        return (
          <BrewDetailScreen
            data={data}
            brew={activeBrew}
            onBack={() => setView(JOURNAL_LIST)}
            onEdit={() => setView({ tab: 'journal', mode: 'form', brewId: activeBrew.id })}
            onDeleted={() => setView(JOURNAL_LIST)}
          />
        )
      }

      return (
        <JournalScreen
          data={data}
          onOpenBrew={(id) => setView({ tab: 'journal', mode: 'detail', brewId: id })}
          onNewBrew={startNewBrew}
          onGoBeans={() => setView(BEANS_LIST)}
        />
      )
    }

    if (view.tab === 'beans') {
      if (view.mode === 'form') {
        return (
          <BeanFormScreen
            data={data}
            bean={activeBean}
            onCancel={() => {
              if (activeBean !== null) {
                setView({ tab: 'beans', mode: 'detail', beanId: activeBean.id })
                return
              }
              setView(BEANS_LIST)
            }}
            onDone={(savedId) => {
              if (savedId !== null) {
                setView({ tab: 'beans', mode: 'detail', beanId: savedId })
                return
              }
              setView(BEANS_LIST)
            }}
          />
        )
      }

      if (view.mode === 'detail') {
        if (activeBean === null) {
          return (
            <BeansScreen
              data={data}
              onOpenBean={(id) => setView({ tab: 'beans', mode: 'detail', beanId: id })}
              onAddBean={() => setView({ tab: 'beans', mode: 'form', beanId: null })}
            />
          )
        }
        return (
          <BeanDetailScreen
            data={data}
            bean={activeBean}
            onBack={() => setView(BEANS_LIST)}
            onEdit={() => setView({ tab: 'beans', mode: 'form', beanId: activeBean.id })}
            onDeleted={() => setView(BEANS_LIST)}
            onOpenBrew={(id) => setView({ tab: 'journal', mode: 'detail', brewId: id })}
          />
        )
      }

      return (
        <BeansScreen
          data={data}
          onOpenBean={(id) => setView({ tab: 'beans', mode: 'detail', beanId: id })}
          onAddBean={() => setView({ tab: 'beans', mode: 'form', beanId: null })}
        />
      )
    }

    return <SettingsScreen />
  }

  return (
    <div className="app">
      <header className="app-bar">
        <div className="app-wordmark">
          <span className="app-name">{APP_NAME}</span>
          <span className="app-tagline">{APP_TAGLINE}</span>
        </div>
        <span className="app-mark">g . s . sec</span>
      </header>

      <main className="app-main">{renderContent()}</main>

      <nav className="tab-bar">
        <button
          type="button"
          className={view.tab === 'journal' ? 'tab tab-active' : 'tab'}
          onClick={() => setView(JOURNAL_LIST)}
        >
          {NAV_JOURNAL}
        </button>
        <button
          type="button"
          className={view.tab === 'beans' ? 'tab tab-active' : 'tab'}
          onClick={() => setView(BEANS_LIST)}
        >
          {NAV_BEANS}
        </button>
        <button type="button" className="tab tab-new" onClick={startNewBrew}>
          {NAV_NEW_BREW}
        </button>
        <button
          type="button"
          className={view.tab === 'settings' ? 'tab tab-active' : 'tab'}
          onClick={() => setView(SETTINGS_LIST)}
        >
          {NAV_SETTINGS}
        </button>
      </nav>
    </div>
  )
}
