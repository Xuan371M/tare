import { useCallback, useId, useRef } from 'react'
import {
  dialRange,
  isMajorTick,
  ratioToFraction,
  roundRatio,
  tickFractions,
} from '../logic/dialGeometry'
import { formatRatio } from '../logic/ratio'
import type { MethodCategory } from '../storage/types'

type RatioDialProps = {
  category: MethodCategory
  ratioValue: number
  doseG: number
  onChange: (ratioValue: number) => void
}

const VIEW = 240
const CENTER = VIEW / 2
const RADIUS = 96
const BEZEL_RADIUS = 110
const TICK_OUTER = 104
const TICK_MAJOR_INNER = 87
const TICK_MINOR_INNER = 95
const KNOB_RADIUS = 78
const KNOB_INNER_RADIUS = 68
const POINTER_LENGTH = 70
const GAP_FRACTION = 0.25
const ARC_FRACTION = 1 - GAP_FRACTION
const TWO_PI = Math.PI * 2
const START_ANGLE = Math.PI / 2 + (GAP_FRACTION / 2) * TWO_PI

function fractionAngle(fraction: number): number {
  return START_ANGLE + fraction * ARC_FRACTION * TWO_PI
}

function pointFor(fraction: number, radius: number): { x: number; y: number } {
  const angle = fractionAngle(fraction)
  return {
    x: CENTER + Math.cos(angle) * radius,
    y: CENTER + Math.sin(angle) * radius,
  }
}

function fractionFromPoint(x: number, y: number): number {
  const dx = x - CENTER
  const dy = y - CENTER
  let angle = Math.atan2(dy, dx) - START_ANGLE
  while (angle < 0) {
    angle += TWO_PI
  }
  while (angle > TWO_PI) {
    angle -= TWO_PI
  }
  const fraction = angle / (ARC_FRACTION * TWO_PI)
  if (fraction > 1) {
    return fraction - 1 > GAP_FRACTION / ARC_FRACTION / 2 ? 0 : 1
  }
  return fraction
}

function describeArc(fromFraction: number, toFraction: number, radius: number): string {
  const start = pointFor(fromFraction, radius)
  const end = pointFor(toFraction, radius)
  const sweep = (toFraction - fromFraction) * ARC_FRACTION * TWO_PI
  const largeArc = sweep > Math.PI ? 1 : 0
  return `M ${start.x} ${start.y} A ${radius} ${radius} 0 ${largeArc} 1 ${end.x} ${end.y}`
}

export default function RatioDial({ category, ratioValue, doseG, onChange }: RatioDialProps) {
  const range = dialRange(category)
  const fraction = ratioToFraction(ratioValue, category)
  const ticks = tickFractions(category)
  const indicator = pointFor(fraction, RADIUS)
  const titleId = useId()
  const svgRef = useRef<SVGSVGElement | null>(null)

  const setFromClient = useCallback(
    (clientX: number, clientY: number) => {
      const svg = svgRef.current
      if (svg === null) {
        return
      }
      const rect = svg.getBoundingClientRect()
      const scaleX = VIEW / rect.width
      const scaleY = VIEW / rect.height
      const localX = (clientX - rect.left) * scaleX
      const localY = (clientY - rect.top) * scaleY
      const nextFraction = fractionFromPoint(localX, localY)
      const next = roundRatio(range.min + nextFraction * (range.max - range.min), category)
      if (next !== ratioValue) {
        onChange(next)
      }
    },
    [category, onChange, range.max, range.min, ratioValue],
  )

  const handlePointerDown = useCallback(
    (event: React.PointerEvent<SVGSVGElement>) => {
      event.preventDefault()
      event.currentTarget.setPointerCapture(event.pointerId)
      setFromClient(event.clientX, event.clientY)
    },
    [setFromClient],
  )

  const handlePointerMove = useCallback(
    (event: React.PointerEvent<SVGSVGElement>) => {
      if (event.buttons === 0) {
        return
      }
      setFromClient(event.clientX, event.clientY)
    },
    [setFromClient],
  )

  const step = useCallback(
    (direction: number) => {
      const next = roundRatio(ratioValue + direction * range.step, category)
      if (next !== ratioValue) {
        onChange(next)
      }
    },
    [category, onChange, range.step, ratioValue],
  )

  const handleKeyDown = useCallback(
    (event: React.KeyboardEvent<SVGSVGElement>) => {
      if (event.key === 'ArrowUp' || event.key === 'ArrowRight') {
        event.preventDefault()
        step(1)
        return
      }
      if (event.key === 'ArrowDown' || event.key === 'ArrowLeft') {
        event.preventDefault()
        step(-1)
        return
      }
      if (event.key === 'Home') {
        event.preventDefault()
        onChange(roundRatio(range.min, category))
        return
      }
      if (event.key === 'End') {
        event.preventDefault()
        onChange(roundRatio(range.max, category))
      }
    },
    [category, onChange, range.max, range.min, step],
  )

  const yieldG = doseG > 0 ? Math.round(doseG * ratioValue) : 0
  const pointerDeg = (fractionAngle(fraction) - Math.PI / 2) * (180 / Math.PI)

  return (
    <div className="ratio-dial">
      <svg
        ref={svgRef}
        className="ratio-dial-svg"
        viewBox={`0 0 ${VIEW} ${VIEW}`}
        role="slider"
        tabIndex={0}
        aria-labelledby={titleId}
        aria-valuemin={range.min}
        aria-valuemax={range.max}
        aria-valuenow={ratioValue}
        aria-valuetext={formatRatio(1, ratioValue)}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onKeyDown={handleKeyDown}
      >
        <title id={titleId}>Ratio dial</title>
        <circle className="ratio-dial-bezel" cx={CENTER} cy={CENTER} r={BEZEL_RADIUS} />
        <path
          className="ratio-dial-track"
          d={describeArc(0, 1, RADIUS)}
          fill="none"
        />
        <path
          className="ratio-dial-fill"
          d={describeArc(0, Math.max(fraction, 0.0001), RADIUS)}
          fill="none"
        />
        {ticks.map((tickFraction, index) => {
          const major = isMajorTick(index)
          const inner = pointFor(tickFraction, major ? TICK_MAJOR_INNER : TICK_MINOR_INNER)
          const outer = pointFor(tickFraction, TICK_OUTER)
          const active = tickFraction <= fraction + 0.0001
          return (
            <line
              key={index}
              className={active ? 'ratio-tick ratio-tick-active' : 'ratio-tick'}
              x1={inner.x}
              y1={inner.y}
              x2={outer.x}
              y2={outer.y}
              strokeWidth={major ? 2 : 1}
            />
          )
        })}
        <circle className="ratio-dial-knob" cx={CENTER} cy={CENTER} r={KNOB_RADIUS} />
        <circle
          className="ratio-dial-knob-inner"
          cx={CENTER}
          cy={CENTER}
          r={KNOB_INNER_RADIUS}
        />
        <line
          className="ratio-dial-pointer"
          x1={CENTER}
          y1={CENTER}
          x2={CENTER}
          y2={CENTER + POINTER_LENGTH}
          style={{ transform: `rotate(${pointerDeg}deg)`, transformOrigin: `${CENTER}px ${CENTER}px` }}
        />
        <circle className="ratio-dial-hub" cx={CENTER} cy={CENTER} r={7} />
        <circle className="ratio-dial-indicator" cx={indicator.x} cy={indicator.y} r={6} />
      </svg>
      <div className="ratio-dial-center">
        <span className="ratio-dial-value num">{formatRatio(1, ratioValue)}</span>
        {doseG > 0 ? (
          <span className="ratio-dial-yield num">{doseG} to {yieldG} g</span>
        ) : (
          <span className="ratio-dial-hint">Enter a dose to compute yield</span>
        )}
      </div>
    </div>
  )
}
