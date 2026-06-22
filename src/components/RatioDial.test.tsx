import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import RatioDial from './RatioDial'

let container: HTMLDivElement
let root: Root

beforeEach(() => {
  container = document.createElement('div')
  document.body.appendChild(container)
  root = createRoot(container)
})

afterEach(() => {
  act(() => {
    root.unmount()
  })
  container.remove()
})

function render(node: React.ReactElement) {
  act(() => {
    root.render(node)
  })
}

function pressKey(key: string) {
  const svg = container.querySelector('svg')
  act(() => {
    svg?.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true }))
  })
}

describe('RatioDial', () => {
  it('renders the controlled ratio in tabular numerals', () => {
    render(
      <RatioDial category="pourover" ratioValue={16} doseG={15} onChange={() => {}} />,
    )
    const value = container.querySelector('.ratio-dial-value')
    expect(value?.textContent).toBe('1:16.0')
  })

  it('shows the computed yield from the dose', () => {
    render(
      <RatioDial category="pourover" ratioValue={16} doseG={15} onChange={() => {}} />,
    )
    const yieldText = container.querySelector('.ratio-dial-yield')
    expect(yieldText?.textContent).toBe('15 to 240 g')
  })

  it('steps the ratio up by one brew increment on arrow up', () => {
    let next = 0
    render(
      <RatioDial
        category="pourover"
        ratioValue={16}
        doseG={15}
        onChange={(value) => {
          next = value
        }}
      />,
    )
    pressKey('ArrowUp')
    expect(next).toBe(16.5)
  })

  it('steps the ratio down by one espresso increment on arrow down', () => {
    let next = 0
    render(
      <RatioDial
        category="espresso"
        ratioValue={2}
        doseG={18}
        onChange={(value) => {
          next = value
        }}
      />,
    )
    pressKey('ArrowDown')
    expect(next).toBeCloseTo(1.9, 10)
  })

  it('jumps to the range maximum on End', () => {
    let next = 0
    render(
      <RatioDial
        category="pourover"
        ratioValue={16}
        doseG={15}
        onChange={(value) => {
          next = value
        }}
      />,
    )
    pressKey('End')
    expect(next).toBe(20)
  })

  it('prompts for a dose when none is set', () => {
    render(
      <RatioDial category="pourover" ratioValue={16} doseG={0} onChange={() => {}} />,
    )
    expect(container.querySelector('.ratio-dial-yield')).toBeNull()
    expect(container.querySelector('.ratio-dial-hint')).not.toBeNull()
  })
})
