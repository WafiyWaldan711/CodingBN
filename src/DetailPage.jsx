import { useEffect, useState } from 'react'
import { Link, useLocation, useParams } from 'react-router'
import { COLORS, MAX_ID, get, idFromUrl, title } from './pokeData'
import MissingPage from './MissingPage'
import TypeBadges from './TypeBadges.jsx'
import { artworkUrl } from './pokemon.js'

const words = text => text.split('-').map(title).join(' ')
const card = 'rounded-xl border border-slate-700 bg-slate-800 p-5'
const button = 'inline-flex items-center justify-center rounded-lg bg-slate-600 px-4 py-2 font-semibold text-white disabled:opacity-40'

async function load(id) {
  const [p, s] = await Promise.all([get(`pokemon/${id}`), get(`pokemon-species/${id}`)])
  const [types, evolution] = await Promise.all([
    Promise.all(p.types.map(t => get(`type/${t.type.name}`))),
    s.evolution_chain ? get(s.evolution_chain.url.split('/api/v2/')[1]) : null,
  ])

  const multipliers = Object.fromEntries(Object.keys(COLORS).map(t => [t, 1]))
  types.forEach(({ damage_relations: d }) => {
    const apply = (list, x) => list.forEach(t => (multipliers[t.name] *= x))
    apply(d.double_damage_from, 2)
    apply(d.half_damage_from, 0.5)
    apply(d.no_damage_from, 0)
  })

  return { p, s, multipliers, chain: evolution?.chain }
}

function requirement(d) {
  const parts = [words(d.trigger.name)]
  Object.entries(d).forEach(([key, value]) => {
    if (key === 'trigger' || value === null || value === false || value === '') return
    const shown = key === 'gender' ? (value === 1 ? 'female' : 'male') : value.name ? words(value.name) : value === true ? '' : value
    parts.push(`${words(key.replaceAll('_', '-'))} ${shown}`.trim())
  })
  return parts.join(', ')
}

function Stage({ node, current }) {
  const id = idFromUrl(node.species.url)
  const how = [...new Set(node.evolution_details.map(requirement))].join(' or ')
  const branched = node.evolves_to.length > 1
  const direction = branched ? 'flex-col' : 'flex-col sm:flex-row'

  return (
    <li className={`flex items-center justify-center gap-3 ${direction}`}>
      <div className="flex w-40 flex-col items-center gap-2 text-center">
        {how && <p className="text-xs">{how}</p>}
        <Link
          to={`/pokemon/${id}`}
          aria-current={id === current ? 'page' : undefined}
          className={`flex w-full flex-col items-center rounded-xl border-2 bg-slate-700 p-3 transition hover:scale-110 hover:shadow-lg ${
            id === current ? 'border-red-500' : 'border-transparent'
          }`}
        >
          <img src={artworkUrl(id)} alt="" loading="lazy" className="h-28 w-28 object-contain" />
          <span className="font-bold">{words(node.species.name)}</span>
          {id === current && <span className="text-xs">Current</span>}
        </Link>
      </div>

      {node.evolves_to.length > 0 && (
        <>
          <span aria-hidden="true" className={`text-2xl ${branched ? '' : 'sm:-rotate-90'}`}>↓</span>
          <ul className="flex flex-wrap items-start justify-center gap-4">
            {node.evolves_to.map(next => (
              <Stage key={next.species.name} node={next} current={current} />
            ))}
          </ul>
        </>
      )}
    </li>
  )
}

function Facts({ rows }) {
  return (
    <dl className="grid grid-cols-2 gap-2">
      {rows.map(([label, value]) => (
        <div key={label}>
          <dt className="font-semibold">{label}</dt>
          <dd>{value ?? 'Unknown'}</dd>
        </div>
      ))}
    </dl>
  )
}

function Details({ id, teamIds, onToggle, locked }) {
  const { state } = useLocation()
  const [data, setData] = useState(null)
  const [error, setError] = useState(false)
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    let ignore = false
    setError(false)
    load(id)
      .then(result => !ignore && setData(result))
      .catch(e => !ignore && setError(e.message === '404' ? 'missing' : 'network'))
    return () => { ignore = true }
  }, [id, attempt])

  useEffect(() => {
    if (data) document.title = `${words(data.s.name)} | Kanto Field Guide`
  }, [data])

  const back = (
    <div className="flex flex-wrap gap-2">
      <Link to={`/${sessionStorage.getItem('rosterSearch') ?? ''}`} className={button}>← Back to roster</Link>
      {state?.from === 'team' && <Link to="/team" className={button}>← Back to team</Link>}
    </div>
  )

  if (error === 'missing') return <MissingPage title="Pokémon not found" />
  if (error) return (
    <div className="space-y-4 text-slate-200">
      {back}
      <p role="alert">Couldn’t load this Pokémon. Check your connection and try again.</p>
      <button type="button" className={button} onClick={() => setAttempt(a => a + 1)}>Try again</button>
    </div>
  )
  if (!data) return (
    <div className="space-y-4 text-slate-200">
      {back}
      <p role="status">Loading…</p>
      <div className="h-64 animate-pulse rounded-xl bg-slate-700" />
    </div>
  )

  const { p, s, multipliers, chain } = data
  const name = words(s.name)
  const description = s.flavor_text_entries.find(e => e.language.name === 'en')?.flavor_text.replace(/\s+/g, ' ')
  const total = p.stats.reduce((sum, x) => sum + x.base_stat, 0)
  const onTeam = teamIds.includes(id)
  const full = teamIds.length >= 6
  const groups = [
    ['Weak to (2×)', x => x > 1, 2],
    ['Resistant to (½×)', x => x === 0.5, 0.5],
    ['Resistant to (¼×)', x => x === 0.25, 0.25],
    ['Immune to (0×)', x => x === 0, 0],
  ]

  return (
    <div className="space-y-4 text-slate-200">
      {back}

      <div className="grid gap-4 md:grid-cols-2">
        <section className={`${card} flex flex-col items-center justify-center text-center`}>
          <img src={artworkUrl(id)} alt={name} className="h-64 w-64 max-w-full object-contain" />
          <p>#{String(id).padStart(3, '0')}</p>
          <h1 className="text-4xl font-black text-slate-200">{name}</h1>
          <TypeBadges type={p.types.map(t => t.type.name)} />
          <p className="mt-3">{description ?? 'No description available.'}</p>
        </section>

        <section className={card}>
          <h2 className="mb-2 text-xl font-bold text-slate-200">Base stats (total {total})</h2>
          <div className="space-y-2">
            {p.stats.map(x => (
              <div key={x.stat.name} className="flex items-center gap-2">
                <span className="w-32 shrink-0">{words(x.stat.name)}</span>
                <span className="w-10">{x.base_stat}</span>
                <div className="h-3 flex-1 rounded bg-slate-700" aria-hidden="true">
                  <div className="h-3 rounded bg-emerald-500" style={{ width: `${(x.base_stat / 255) * 100}%` }} />
                </div>
              </div>
            ))}
          </div>

          <div className="mt-4 pt-4">
            <table className="w-full border-collapse text-left">
              <caption className="sr-only">Type matchups</caption>
              <tbody>
                {groups.map(([label, test, usual]) => {
                  const list = Object.entries(multipliers).filter(([, x]) => test(x))
                  return (
                    <tr key={label}>
                      <th scope="row" className="w-32 border border-slate-600 p-2 align-middle font-semibold">
                        {label}
                      </th>
                      <td className="border border-slate-600 p-2">
                        {list.length === 0 ? 'None' : (
                          <div className="flex flex-wrap items-center gap-2 [&_span]:rounded-[4px]!">
                            {list.map(([type, x]) => (
                              <span key={type} className="inline-flex items-center gap-1">
                                <TypeBadges type={type} />
                                {x !== usual && <span className="text-xs font-bold">{x}×</span>}
                              </span>
                            ))}
                          </div>
                        )}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>

          <div className="mt-4 flex flex-wrap justify-center gap-2">
            <button type="button" className={button} onClick={() => onToggle(id)} disabled={locked || (!onTeam && full)}>
              {onTeam ? 'Remove from team' : 'Add to team'}
            </button>
            <Link to={`/compare?ids=${id}`} className={button}>Compare</Link>
          </div>
          {!onTeam && full && <p className="mt-2 text-center text-sm">Your team is full (6/6). Remove a Pokémon first.</p>}
        </section>
      </div>

      <section className={`${card} grid gap-4 md:grid-cols-2`}>
        <div>
          <h2 className="mb-2 text-xl font-bold text-slate-200">General Information</h2>
          <Facts rows={[
            ['Height', `${p.height / 10} m`],
            ['Weight', `${p.weight / 10} kg`],
            ['Abilities', p.abilities.map(a => words(a.ability.name) + (a.is_hidden ? ' (hidden)' : '')).join(', ')],
            ['Habitat', s.habitat && words(s.habitat.name)],
          ]} />
        </div>
        <div className="border-t border-slate-600 pt-4 md:border-t-0 md:border-l md:pt-0 md:pl-4">
          <h2 className="mb-2 text-xl font-bold text-slate-200">Training</h2>
          <Facts rows={[
            ['Egg groups', s.egg_groups.map(g => words(g.name)).join(', ')],
            ['Growth rate', s.growth_rate && words(s.growth_rate.name)],
            ['Capture rate', s.capture_rate],
            ['Base happiness', s.base_happiness],
          ]} />
        </div>
      </section>

      <section className={card}>
        <h2 className="mb-4 text-center text-xl font-bold text-slate-200">Evolution chain</h2>
        {chain ? (
          <ul className="flex justify-center">
            <Stage node={chain} current={id} />
          </ul>
        ) : (
          <p>Not available.</p>
        )}
      </section>

      <nav aria-label="Pokémon" className="flex justify-between">
        {id > 1 ? <Link to={`/pokemon/${id - 1}`} state={state} className={button}>← Previous</Link> : <span />}
        {id < MAX_ID && <Link to={`/pokemon/${id + 1}`} state={state} className={button}>Next →</Link>}
      </nav>
    </div>
  )
}

export default function DetailPage(props) {
  const id = Number(useParams().id)
  if (!Number.isInteger(id) || id < 1 || id > MAX_ID) return <MissingPage title="Pokémon not found" />
  return <Details key={id} id={id} {...props} />
}