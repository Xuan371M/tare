import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import BrewTimer from './BrewTimer'

let container: HTMLDivElement
let root: Root

beforeEach(() => {
  vi.useFakeTimers()
  container = document.createElement('div')
  document.body.appendChild(container)
  root = createRoot(container)
})

afterEach(() => {
  act(() => {
    root.unmount()
  })
  container.remove()
  vi.useRealTimers()
})

function render(node: React.ReactElement) {
  act(() => {
    root.render(node)
  })
}

function clickButton(label: string) {
  const button = Array.from(container.querySelectorAll('button')).find(
    (node) => node.textContent === label,
  )
  act(() => {
    button?.dispatchEvent(new MouseEvent('click', { bubbles: true }))
  })
}

function advance(ms: number) {
  act(() => {
    vi.advanceTimersByTime(ms)
  })
}

describe('BrewTimer', () => {
  it('starts at zero with the method phase label', () => {
    render(<BrewTimer method="V60" onFinish={() => {}} />)
    expect(container.querySelector('.brew-timer-clock')?.textContent).toBe('0:00')
    expect(container.querySelector('.brew-timer-phase')?.textContent).toBe('Bloom')
  })

  it('advances the clock while running', () => {
    render(<BrewTimer method="V60" onFinish={() => {}} />)
    clickButton('Start')
    advance(5000)
    expect(container.querySelector('.brew-timer-clock')?.textContent).toBe('0:05')
  })

  it('reports total seconds on finish', () => {
    let total = -1
    render(
      <BrewTimer
        method="Espresso"
        onFinish={(seconds) => {
          total = seconds
        }}
      />,
    )
    clickButton('Start')
    advance(28000)
    clickButton('Finish')
    expect(total).toBe(28)
  })

  it('shows the espresso window read once running', () => {
    render(<BrewTimer method="Espresso" onFinish={() => {}} />)
    clickButton('Start')
    advance(28000)
    const label = container.querySelector('.brew-timer-window-label')
    expect(label?.textContent).toBe('In window')
  })

  it('marks the espresso shot above its window when slow', () => {
    render(<BrewTimer method="Espresso" onFinish={() => {}} />)
    clickButton('Start')
    advance(40000)
    const label = container.querySelector('.brew-timer-window-label')
    expect(label?.textContent).toBe('Above window')
  })
})
