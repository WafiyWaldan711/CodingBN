import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import { COLORS, loadPage } from './pokeData'
import { artworkUrl } from './pokemon.js'

const control = 'rounded-lg border border-slate-600 bg-slate-800 px-3 py-2 text-white'
const button = 'rounded-lg bg-slate-600 px-4 py-2 font-semibold text-white disabled:opacity-40'

export default function Catalogue({ teamIds, captainId, onToggle, locked }) {
  const [params, setParams] = useSearchParams()
  const q = params.get('q') ?? ''
  const type = COLORS[params.get('type')] ? params.get('type') : ''
  const sort = params.get('sort') ?? 'number'
  const view = params.get('view') ?? 'grid'
  const page = Number(params.get('page') ?? 1)
  const source = params.get('source') ?? 'live'
  const live = source === 'live'
  const key = [live, q, type, sort, page].join('|')
  const [result, setResult] = useState(null)
  const loading = result?.key !== key
  const full = teamIds.length >= 6

  function update(changes, replace = false) {
    setParams(old => {
      const next = new URLSearchParams(old)
      if (!('page' in changes)) next.delete('page')
      Object.entries(changes).forEach(([k, v]) => (v ? next.set(k, v) : next.delete(k)))
      return next
    }, { replace })
  }

  useEffect(() => {
    let ignore = false
    loadPage({ live, q, type, sort, page })
      .then(data => !ignore && setResult({ ...data, key }))
      .catch(() => !ignore && update({ source: 'fallback' }, true))
    return () => { ignore = true }
  }, [key])

  useEffect(() => {
    sessionStorage.setItem('rosterSearch', params.size ? `?${params}` : '')
  }, [params])

  return (
    <section id="starters" className="mt-6 scroll-mt-20 space-y-4 text-slate-200">
      {source === 'fallback' && (
        <p role="alert" className="rounded-lg border-2 border-amber-400 p-3">
          Live data is unavailable, so you’re seeing the 25-Pokémon classroom sample.
        </p>
      )}

      <div className="flex flex-wrap items-center gap-4">
        <input
          aria-label="Search by name or number"
          placeholder="Name or number"
          value={q}
          onChange={e => update({ q: e.target.value }, true)}
          className={`${control} w-full sm:w-96`}
        />
        <select aria-label="Type" value={type} onChange={e => update({ type: e.target.value })} className={control}>
          <option value="">All types</option>
          {Object.keys(COLORS).map(t => <option key={t} value={t}>{t}</option>)}
        </select>
        <select aria-label="Sort by" value={sort} onChange={e => update({ sort: e.target.value })} className={control}>
          <option value="number">Number</option>
          <option value="name">Name A–Z</option>
        </select>
        <div className="ml-auto flex flex-wrap justify-end gap-4">
          <button type="button" className={button} onClick={() => update({ view: view === 'grid' ? 'list' : 'grid', page: params.get('page') })}>
            {view === 'grid' ? 'List view' : 'Grid view'}
          </button>
          <button type="button" className={button} onClick={() => update({ source: live ? 'sample' : '' })}>
            {live ? 'Use classroom sample' : 'Use live data'}
          </button>
        </div>
      </div>

      <p role="status">{loading ? 'Loading…' : `${result.total} Pokémon found`}</p>
      {full && <p>Your team is full (6/6). Remove a Pokémon to add another.</p>}
      {!loading && result.total === 0 && <p>No Pokémon match your search.</p>}

      <ul className={view === 'grid' ? 'grid gap-4 sm:grid-cols-2 lg:grid-cols-3' : 'space-y-3'}>
        {loading
          ? Array.from({ length: 12 }, (_, i) => <li key={i} className="h-40 animate-pulse rounded-xl bg-slate-700" />)
          : result.items.map(p => {
              const onTeam = teamIds.includes(p.id)
              const isCaptain = p.id === captainId
              return (
                <li
                  key={p.id}
                  className={`relative flex gap-3 rounded-xl border p-4 transition hover:-translate-y-1 hover:shadow-lg ${
                    isCaptain
                      ? 'border-amber-500 bg-amber-200 pt-9 text-slate-900'
                      : onTeam
                        ? 'border-emerald-500 bg-emerald-100 pt-9 text-slate-900'
                        : 'border-slate-700 bg-slate-800'
                  } ${view === 'grid' ? 'flex-col' : 'flex-wrap items-center justify-between'}`}
                >
                  {isCaptain && (
                    <svg viewBox="0 0 24 24" className="absolute left-3 top-2 h-6 w-6" fill="#f5b301" stroke="#92620a" strokeWidth="1.5" strokeLinejoin="round" role="img" aria-label="Captain">
                      <path d="M3 7l4.5 4L12 4l4.5 7L21 7l-2 12H5L3 7z" />
                    </svg>
                  )}
                  {onTeam && (
                    <p className={`absolute right-3 top-2 text-sm font-semibold ${isCaptain ? 'text-amber-900' : 'text-emerald-800'}`}>
                      Added to roster
                    </p>
                  )}

                  <Link to={`/pokemon/${p.id}`} className={`flex gap-3 ${view === 'grid' ? 'w-full flex-col' : 'min-w-64 flex-1 items-center'}`}>
                    <img src={artworkUrl(p.id)} alt="" loading="lazy" className={view === 'grid' ? 'mx-auto h-32 w-32' : 'h-16 w-16'} />
                    <div className="min-w-0 flex-1">
                      <p className="text-left text-sm font-normal">#{String(p.id).padStart(3, '0')}</p>
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold">{p.name}</span>
                        <span className="flex flex-wrap justify-end gap-1">
                          {p.type.map(t => (
                            <span
                              key={t}
                              className="inline-flex items-center justify-center rounded-full px-2 py-1 text-xs font-bold leading-none"
                              style={{
                                backgroundColor: `color-mix(in srgb, ${COLORS[t.toLowerCase()]} 45%, black)`,
                                color: `color-mix(in srgb, ${COLORS[t.toLowerCase()]} 30%, white)`,
                              }}
                            >
                              {t}
                            </span>
                          ))}
                        </span>
                      </div>
                      <p className="mt-1 text-sm">Base stat total: {p.total}</p>
                    </div>
                  </Link>

                  <button
                    type="button"
                    className={button}
                    onClick={() => onToggle(p.id)}
                    disabled={locked || (!onTeam && full)}
                    title={!onTeam && full ? 'Team is full (6/6)' : undefined}
                  >
                    {onTeam ? 'Remove from team' : 'Add to Team'}
                  </button>
                </li>
              )
            })}
      </ul>

      {!loading && result.pages > 1 && (
        <nav aria-label="Pagination" className="flex items-center justify-center gap-3">
          <button type="button" className={button} disabled={result.page === 1} onClick={() => update({ page: result.page - 1 })}>Previous</button>
          <span>Page {result.page} of {result.pages}</span>
          <button type="button" className={button} disabled={result.page === result.pages} onClick={() => update({ page: result.page + 1 })}>Next</button>
        </nav>
      )}
    </section>
  )
}