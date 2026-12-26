import { parties } from './politics'
export function Seats({ seats, names }: { seats: number[]; names?: string[] }) {
  const total = seats.reduce((a, b) => a + b, 0)
  const points = (total === 180 ? [18, 23, 27, 32, 38, 42] : [15, 21, 27, 33])
    .flatMap((count, row) =>
      Array.from({ length: count }, (_, i) => {
        const radius = total === 180 ? 58 + 14 * row : 55 + 24 * row
        const angle = (Math.PI * i) / (count - 1)
        return { angle, x: 140 - radius * Math.cos(angle), y: 137 - radius * Math.sin(angle) }
      }),
    )
    .sort((a, b) => a.angle - b.angle)
  let party = 0,
    end = seats[0]
  return (
    <svg
      viewBox="0 0 280 146"
      role="img"
      aria-label={'国会 ' + total + ' 席'}
      style={{ display: 'block', width: '100%', maxWidth: 325, margin: 'auto' }}
    >
      {points.map(({ x, y }, i) => {
        while (i >= end && party < seats.length - 1) end += seats[++party]
        const item = parties[party]
        return (
          <circle key={i} cx={x} cy={y} r={total === 180 ? 4.18 : 5.1} fill={item.color}>
            <title>
              {names?.[party] ?? item.name} · {seats[party]} 席
            </title>
          </circle>
        )
      })}
      <text x={140} y={117} fill="var(--ink,#16233b)" fontSize="29" fontWeight="700" textAnchor="middle">
        {total}
      </text>
      <text x={140} y={139} fill="var(--muted,#758196)" fontSize="12" textAnchor="middle">
        总议席
      </text>
    </svg>
  )
}
