import { useCallback, useEffect, useId, useRef, useState } from 'react'
import {
  TIMER_FINISH,
  TIMER_LAP,
  TIMER_RESET,
  TIMER_RESUME,
  TIMER_START,
  TIMER_STOP,
  TIMER_WINDOW_ABOVE,
  TIMER_WINDOW_BELOW,
  TIMER_WINDOW_INSIDE,
} from '../copy'
import { formatClock } from '../logic/format'
import { categoryFor, presetFor } from '../logic/presets'
import { classifyWindow, currentPhase } from '../logic/timerPhases'
import type { WindowState } from '../logic/timerPhases'
import type { BrewMethod } from '../storage/types'

type BrewTimerProps = {
  method: BrewMethod
  onFinish: (totalSec: number) => void
}

const VIEW = 240
const CENTER = VIEW / 2
const RADIUS = 100
const TWO_PI = Math.PI * 2
const START_ANGLE = -Math.PI / 2
const FALLBACK_FULL = 240

function pointFor(fraction: number, radius: number): { x: number; y: number } {
  const angle = START_ANGLE + fraction * TWO_PI
  return {
    x: CENTER + Math.cos(angle) * radius,
    y: CENTER + Math.sin(angle) * radius,
  }
}

function describeArc(fromFraction: number, toFraction: number, radius: number): string {
  const start = pointFor(fromFraction, radius)
  const end = pointFor(toFraction, radius)
  const sweep = (toFraction - fromFraction) * TWO_PI
  const largeArc = sweep > Math.PI ? 1 : 0
  return `M ${start.x} ${start.y} A ${radius} ${radius} 0 ${largeArc} 1 ${end.x} ${end.y}`
}

function windowLabel(state: WindowState): string {
  if (state === 'below') {
    return TIMER_WINDOW_BELOW
  }
  if (state === 'above') {
    return TIMER_WINDOW_ABOVE
  }
  return TIMER_WINDOW_INSIDE
}

export default function BrewTimer({ method, onFinish }: BrewTimerProps) {
  const [running, setRunning] = useState(false)
  const [elapsedMs, setElapsedMs] = useState(0)
  const [laps, setLaps] = useState<number[]>([])
  const startRef = useRef(0)
  const baseRef = useRef(0)
  const titleId = useId()

  useEffect(() => {
    if (!running) {
      return
    }

    startRef.current = Date.now()
    const id = window.setInterval(() => {
      setElapsedMs(baseRef.current + (Date.now() - startRef.current))
    }, 100)

    return () => {
      window.clearInterval(id)
    }
  }, [running])

  const start = useCallback(() => {
    setRunning(true)
  }, [])

  const stop = useCallback(() => {
    baseRef.current = baseRef.current + (Date.now() - startRef.current)
    setElapsedMs(baseRef.current)
    setRunning(false)
  }, [])

  const reset = useCallback(() => {
    baseRef.current = 0
    setElapsedMs(0)
    setLaps([])
    setRunning(false)
  }, [])

  const elapsedSec = Math.floor(elapsedMs / 1000)

  const lap = useCallback(() => {
    setLaps((current) => [...current, elapsedSec])
  }, [elapsedSec])

  const finish = useCallback(() => {
    setRunning(false)
    onFinish(elapsedSec)
  }, [elapsedSec, onFinish])

  const category = categoryFor(method)
  const preset = presetFor(method)
  const phase = currentPhase(method, elapsedSec, laps)
  const window_ = classifyWindow(method, elapsedSec)
  const hasWindow = preset.targetTimeMaxSec > 0

  const fullSeconds = hasWindow ? preset.targetTimeMaxSec : FALLBACK_FULL
  const fillFraction = Math.min(elapsedSec / fullSeconds, 1)

  const windowArc =
    category === 'espresso' && hasWindow
      ? describeArc(
          preset.targetTimeMinSec / fullSeconds,
          preset.targetTimeMaxSec / fullSeconds,
          RADIUS,
        )
      : null

  const bloomArc =
    category === 'pourover'
      ? describeArc(0, Math.min(45 / fullSeconds, fillFraction, 1), RADIUS)
      : null

  const lapMarks = laps.map((lapSec) => lapSec / fullSeconds).filter((value) => value <= 1)

  const ringClass =
    window_ === 'inside' && hasWindow && elapsedSec > 0
      ? 'brew-timer-fill brew-timer-fill-inside'
      : 'brew-timer-fill'

  return (
    <div className="brew-timer">
      <svg
        className="brew-timer-svg"
        viewBox={`0 0 ${VIEW} ${VIEW}`}
        role="img"
        aria-labelledby={titleId}
      >
        <title id={titleId}>Brew timer</title>
        <circle
          className="brew-timer-bezel"
          cx={CENTER}
          cy={CENTER}
          r={RADIUS + 14}
          fill="none"
        />
        <circle
          className="brew-timer-track"
          cx={CENTER}
          cy={CENTER}
          r={RADIUS}
          fill="none"
        />
        {windowArc !== null ? (
          <path className="brew-timer-window" d={windowArc} fill="none" />
        ) : null}
        {fillFraction > 0 ? (
          <path
            className={ringClass}
            d={describeArc(0, Math.max(fillFraction, 0.0001), RADIUS)}
            fill="none"
          />
        ) : null}
        {bloomArc !== null && elapsedSec > 0 ? (
          <path className="brew-timer-bloom" d={bloomArc} fill="none" />
        ) : null}
        {lapMarks.map((markFraction, index) => {
          const inner = pointFor(markFraction, RADIUS - 9)
          const outer = pointFor(markFraction, RADIUS + 9)
          return (
            <line
              key={index}
              className="brew-timer-lap-mark"
              x1={inner.x}
              y1={inner.y}
              x2={outer.x}
              y2={outer.y}
            />
          )
        })}
      </svg>
      <div className="brew-timer-center">
        <span className="brew-timer-clock num">{formatClock(elapsedSec)}</span>
        <span className="brew-timer-phase">{phase.label}</span>
        {hasWindow && elapsedSec > 0 ? (
          <span className={`brew-timer-window-label brew-timer-window-${window_}`}>
            {windowLabel(window_)}
          </span>
        ) : null}
      </div>

      <div className="brew-timer-controls">
        {running ? (
          <button type="button" className="action-secondary" onClick={stop}>
            {TIMER_STOP}
          </button>
        ) : (
          <button type="button" className="action-secondary" onClick={start}>
            {elapsedSec > 0 ? TIMER_RESUME : TIMER_START}
          </button>
        )}
        <button
          type="button"
          className="action-secondary"
          onClick={lap}
          disabled={!running}
        >
          {TIMER_LAP}
        </button>
        <button
          type="button"
          className="action-primary"
          onClick={finish}
          disabled={elapsedSec === 0}
        >
          {TIMER_FINISH}
        </button>
      </div>
      {elapsedSec > 0 ? (
        <button type="button" className="brew-timer-reset" onClick={reset}>
          {TIMER_RESET}
        </button>
      ) : null}
    </div>
  )
}
