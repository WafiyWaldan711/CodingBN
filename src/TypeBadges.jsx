import { COLORS } from './pokeData'

export default function TypeBadges({ type }) {
  return (
    <span className="inline-flex flex-wrap gap-1">
      {[type].flat().map(t => (
        <span
          key={t}
          className="inline-flex items-center justify-center rounded-full px-2 py-1 text-xs font-bold capitalize leading-none"
          style={{
            backgroundColor: `color-mix(in srgb, ${COLORS[t.toLowerCase()]} 45%, black)`,
            color: `color-mix(in srgb, ${COLORS[t.toLowerCase()]} 30%, white)`,
          }}
        >
          {t}
        </span>
      ))}
    </span>
  )
}