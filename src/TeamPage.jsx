import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router'
import { COLORS, MAX_ID, get, idFromUrl, sample, title } from './pokeData'
import TypeBadges from './TypeBadges.jsx'
import { artworkUrl } from './pokemon.js'

const TYPES = Object.keys(COLORS)
const card = 'rounded-xl border border-slate-700 bg-slate-800 p-4'
const button = 'rounded-lg bg-slate-600 px-3 py-2 font-semibold text-white disabled:opacity-40'
const average = list => Math.round(list.reduce((a, b) => a + b, 0) / list.length)

function Badges({ list }) {
  if (!list.length) return <p>None</p>
  return <div className="flex flex-wrap gap-1">{list.map(t => <TypeBadges key={t} type={t} />)}</div>
}

export default function TeamPage({ teamIds, onToggle, onClear }) {
  const [names, setNames] = useState(sample)
  const [query, setQuery] = useState('')
  const [loaded, setLoaded] = useState({})
  const [chart, setChart] = useState(null)
  const [error, setError] = useState(false)
  const [attempt, setAttempt] = useState(0)
  const search = useRef(null)

  useEffect(() => {
    get(`pokemon-species?limit=${MAX_ID}`)
      .then(data => setNames(data.results.map(s => ({ id: idFromUrl(s.url), name: title(s.name) }))))
      .catch(() => {})
  }, [])

  useEffect(() => {
    setError(false)
    Promise.all(TYPES.map(t => get(`type/${t}`)))
      .then(data => setChart(Object.fromEntries(data.map(d => [d.name, d.damage_relations]))))
      .catch(() => setError(true))
    teamIds.forEach(id => {
      get(`pokemon/${id}`)
        .then(p => setLoaded(old => ({ ...old, [id]: p })))
        .catch(() => setError(true))
    })
  }, [teamIds.join(), attempt])

  const members = teamIds.map(id => loaded[id]).filter(Boolean)
  const ready = chart && members.length === teamIds.length && members.length > 0
  const nameOf = id => names.find(p => p.id === id)?.name ?? `#${id}`
  const term = query.trim().toLowerCase()
  const matches = names
    .filter(p => !term || p.name.toLowerCase().includes(term) || String(p.id) === term)
    .slice(0, 12)

  function goToPicker() {
    search.current.scrollIntoView({ block: 'center' })
    search.current.focus({ preventScroll: true })
  }

  let analysis = null
  if (ready) {
    const has = (list, type) => list.some(t => t.name === type)
    const multiplier = (attack, p) =>
      p.types.reduce((x, { type }) => {
        const d = chart[type.name]
        if (has(d.no_damage_from, attack)) return 0
        if (has(d.double_damage_from, attack)) return x * 2
        if (has(d.half_damage_from, attack)) return x / 2
        return x
      }, 1)
    const covered = TYPES.filter(defender =>
      members.some(p => p.types.some(({ type }) => has(chart[type.name].double_damage_to, defender))))
    analysis = {
      covered,
      uncovered: TYPES.filter(t => !covered.includes(t)),
      shared: TYPES.filter(t => members.filter(p => multiplier(t, p) > 1).length >= 2),
      stats: members[0].stats.map((s, i) => [s.stat.name, average(members.map(p => p.stats[i].base_stat))]),
      total: average(members.map(p => p.stats.reduce((sum, s) => sum + s.base_stat, 0))),
    }
  }

  return (
    <div className="space-y-4 text-slate-200">
      <h1 className="text-2xl font-bold">Team builder ({teamIds.length}/6)</h1>

      <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }, (_, i) => {
          const id = teamIds[i]
          return (
            <li key={id ?? `empty-${i}`} className={`${card} text-center`}>
              {id ? (
                <>
                  <Link to={`/pokemon/${id}`} state={{ from: 'team' }}>
                    <img src={artworkUrl(id)} alt="" className="mx-auto h-24 w-24" />
                    <span className="font-bold">{nameOf(id)}</span>
                  </Link>
                  <button type="button" className={`${button} mx-auto mt-2 block`} onClick={() => onToggle(id)}>
                    Remove
                  </button>
                </>
              ) : (
                <button type="button" className="h-full min-h-36 w-full" onClick={goToPicker}>
                  + Empty slot
                </button>
              )}
            </li>
          )
        })}
      </ul>

      <button type="button" className={button} onClick={onClear} disabled={!teamIds.length}>Clear team</button>

      <section className={card}>
        <h3 className="mb-2 text-xl font-bold">Team summary</h3>
        {error && (
          <p role="alert">
            Couldn’t load the analysis.{' '}
            <button type="button" className={button} onClick={() => setAttempt(a => a + 1)}>Try again</button>
          </p>
        )}
        {!teamIds.length && <p>Add a Pokémon to see your analysis.</p>}
        {!error && teamIds.length > 0 && !ready && <p role="status">Loading analysis…</p>}
        {analysis && (
          <div className="space-y-2">
            <p>Members: {teamIds.map(nameOf).join(', ')}</p>
            <p>Average base stat total: {analysis.total}</p>
            <ul>
              {analysis.stats.map(([stat, value]) => (
                <li key={stat} className="capitalize">{stat.replace('-', ' ')}: {value}</li>
              ))}
            </ul>
            <h4 className="font-semibold">Covered ({analysis.covered.length}/18)</h4>
            <Badges list={analysis.covered} />
            <h4 className="font-semibold">Uncovered ({analysis.uncovered.length}/18)</h4>
            <Badges list={analysis.uncovered} />
            <h4 className="font-semibold">Shared weaknesses ({analysis.shared.length})</h4>
            <Badges list={analysis.shared} />
          </div>
        )}
      </section>

      <section className={card}>
        <h3 className="mb-2 text-xl font-bold">Add Pokémon</h3>
        <input ref={search} value={query} onChange={e => setQuery(e.target.value)} aria-label="Search the picker"
          placeholder="Name or number" className="w-full rounded-lg border border-slate-600 bg-slate-800 px-3 py-2" />
        <ul className="mt-3 grid gap-2 sm:grid-cols-3">
          {matches.map(p => (
            <li key={p.id}>
              <button type="button" className={`${button} w-full`} onClick={() => onToggle(p.id)}
                disabled={teamIds.includes(p.id) || teamIds.length >= 6}>
                {teamIds.includes(p.id) ? 'Added: ' : 'Add '}{p.name}
              </button>
            </li>
          ))}
        </ul>
        {teamIds.length >= 6 && <p className="mt-2">Your team is full (6/6). Remove a member to add another.</p>}
      </section>
    </div>
  )
}