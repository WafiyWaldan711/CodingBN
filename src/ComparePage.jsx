import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router'
import { COLORS, MAX_ID, get, sample, title } from './pokeData.js'
import TypeBadges from './TypeBadges.jsx'
import { artworkUrl } from './pokemon.js'

const TYPES = Object.keys(COLORS)
const card = 'rounded-xl border border-slate-700 bg-slate-800 p-4'
const button = 'rounded-lg bg-slate-600 px-4 py-2 font-semibold text-white disabled:opacity-40'
const words = text => text.split('-').map(title).join(' ')
const totalOf = p => p.stats.reduce((sum, s) => sum + s.base_stat, 0)

async function load(id) {
  const p = await get(`pokemon/${id}`)
  const types = await Promise.all(p.types.map(t => get(`type/${t.type.name}`)))
  const multipliers = Object.fromEntries(TYPES.map(t => [t, 1]))
  types.forEach(({ damage_relations: d }) => {
    d.double_damage_from.forEach(t => (multipliers[t.name] *= 2))
    d.half_damage_from.forEach(t => (multipliers[t.name] *= 0.5))
    d.no_damage_from.forEach(t => (multipliers[t.name] = 0))
  })
  return { ...p, multipliers }
}

function Matchups({ multipliers }) {
  const groups = [
    ['Weak to', x => x > 1],
    ['Resistant to', x => x > 0 && x < 1],
    ['Immune to', x => x === 0],
  ]
  return groups.map(([label, test]) => {
    const list = TYPES.filter(t => test(multipliers[t]))
    return (
      <div key={label} className="mt-2">
        <h4 className="font-semibold">{label}</h4>
        {list.length === 0 ? 'None' : list.map(t => (
          <span key={t} className="mr-2 inline-block">
            <TypeBadges type={t} /> {multipliers[t] === 0.25 ? '¼' : multipliers[t] === 0.5 ? '½' : multipliers[t]}×
          </span>
        ))}
      </div>
    )
  })
}

function Bar({ value, higher, mirrored }) {
  return (
    <div className={`flex items-center gap-2 ${mirrored ? 'flex-row-reverse' : ''}`}>
      <span className={`w-10 text-center ${higher ? 'font-bold underline' : ''}`}>{value}</span>
      <div className={`flex h-3 flex-1 rounded bg-slate-700 ${mirrored ? 'justify-end' : ''}`} aria-hidden="true">
        <div className={`h-3 rounded ${higher ? 'bg-emerald-500' : 'bg-slate-500'}`} style={{ width: `${(value / 255) * 100}%` }} />
      </div>
    </div>
  )
}

export default function ComparePage({ teamIds }) {
  const [params, setParams] = useSearchParams()
  const [loaded, setLoaded] = useState({})
  const [error, setError] = useState(false)
  const [attempt, setAttempt] = useState(0)

  const [first, second] = (params.get('ids') ?? '').split(',').map(Number)
  const valid = id => Number.isInteger(id) && id >= 1 && id <= MAX_ID
  const left = valid(first) ? first : ''
  const right = valid(second) && second !== first ? second : ''
  const needed = [...new Set([...teamIds, left, right].filter(Boolean))]

  useEffect(() => {
    setError(false)
    needed.forEach(id => {
      load(id)
        .then(p => setLoaded(old => ({ ...old, [id]: p })))
        .catch(() => setError(true))
    })
  }, [needed.join(), attempt])

  const nameOf = id =>
    sample.find(p => p.id === id)?.name ?? (loaded[id] ? words(loaded[id].species.name) : `#${id}`)
  const options = [...new Set([...sample.map(p => p.id), ...needed])].sort((a, b) => a - b)
  const choose = (a, b) => setParams({ ids: `${a},${b}` })
  const a = loaded[left]
  const b = loaded[right]

  function selector(label, value, other, onChange) {
    return (
      <label className="flex flex-col gap-1 font-semibold">
        {label}
        <select value={value} onChange={e => onChange(e.target.value)}
          className="rounded-lg border border-slate-600 bg-slate-800 px-3 py-2">
          <option value="">Choose a Pokémon</option>
          {options.map(id => (
            <option key={id} value={id} disabled={id === other}>{nameOf(id)}</option>
          ))}
        </select>
      </label>
    )
  }

  let totals = null
  if (a && b) {
    const x = totalOf(a)
    const y = totalOf(b)
    const sentence = x === y
      ? 'It’s a tie on base stat total.'
      : `${nameOf(x > y ? left : right)} has the higher base stat total.`
    totals = { x, y, sentence }
  }

  return (
    <div className="space-y-4 text-slate-200">
      <h1 className="text-2xl font-bold">Compare</h1>

      <div className="grid gap-3 md:grid-cols-[1fr_auto_1fr] md:items-end">
        {selector('First Pokémon', left, right, v => choose(v, right))}
        <div className="flex justify-center gap-2">
          <button type="button" className={button} onClick={() => choose(right, left)} disabled={!left && !right}>Swap</button>
          <button type="button" className="rounded-lg bg-red-600 px-4 py-2 font-semibold text-white hover:bg-red-700 disabled:opacity-40" onClick={() => setParams({})} disabled={!left && !right}>Clear</button>
        </div>
        {selector('Second Pokémon', right, left, v => choose(left, v))}
      </div>

      {error && (
        <p role="alert">
          Couldn’t load the comparison.{' '}
          <button type="button" className={button} onClick={() => setAttempt(n => n + 1)}>Try again</button>
        </p>
      )}

      <div className="grid gap-4 md:grid-cols-2">
        {[left, right].map((id, i) => {
          const p = loaded[id]
          return (
            <section key={i} className={card}>
              {!id && <p>Choose a Pokémon.</p>}
              {id && !p && !error && <p role="status">Loading…</p>}
              {p && (
                <>
                  <img src={artworkUrl(id)} alt="" className="mx-auto h-40 w-40 object-contain" />
                  <h3 className="text-center text-xl font-bold">{nameOf(id)}</h3>
                  <p className="text-center">
                    {p.types.map(t => <TypeBadges key={t.type.name} type={t.type.name} />)}
                  </p>
                  <p className="text-center">Base stat total: {totalOf(p)}</p>
                  <Matchups multipliers={p.multipliers} />
                </>
              )}
            </section>
          )
        })}
      </div>

      {totals && (
        <section className={`${card} space-y-2`}>
          <h3 className="text-center text-xl font-bold">{nameOf(left)} vs {nameOf(right)}</h3>
          {a.stats.map((s, i) => {
            const x = s.base_stat
            const y = b.stats[i].base_stat
            return (
              <div key={s.stat.name}>
                <p className="text-center text-sm">{words(s.stat.name)}</p>
                <div className="grid grid-cols-2 gap-2">
                  <Bar value={x} higher={x > y} mirrored />
                  <Bar value={y} higher={y > x} />
                </div>
              </div>
            )
          })}
          <p className="text-center font-bold">Total: {totals.x} vs {totals.y}</p>
          <p role="status" className="text-center"> {totals.sentence}</p>
        </section>
      )}
    </div>
  )
}