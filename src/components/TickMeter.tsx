type TickMeterProps = {
  value: number
  max?: number
  size?: 'sm' | 'lg'
}

const DEFAULT_MAX = 5

export default function TickMeter({ value, max = DEFAULT_MAX, size = 'sm' }: TickMeterProps) {
  const segments = Array.from({ length: max }, (_, index) => index < value)
  const className = size === 'lg' ? 'tickmeter tickmeter-lg' : 'tickmeter'

  return (
    <span className={className} role="img" aria-label={`${value} of ${max}`}>
      {segments.map((on, index) => (
        <span key={index} className={on ? 'tickmeter-seg is-on' : 'tickmeter-seg'} />
      ))}
    </span>
  )
}
