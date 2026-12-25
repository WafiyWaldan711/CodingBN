import { useEffect, useState } from 'react'
import roster from './roster'

export const MAX_ID = 1025
export const COLORS = {
  normal: '#A8A878', fire: '#F08030', water: '#6890F0', electric: '#F8D030', grass: '#78C850', ice: '#98D8D8',
  fighting: '#C03028', poison: '#A040A0', ground: '#E0C068', flying: '#A890F0', psychic: '#F85888', bug: '#A8B820',
  rock: '#B8A038', ghost: '#705898', dragon: '#7038F8', dark: '#705848', steel: '#B8B8D0', fairy: '#EE99AC',
}

const STATS = {
  1: ['Grass Poison', 318], 4: ['Fire', 309], 7: ['Water', 314], 10: ['Bug', 195], 16: ['Normal Flying', 251],
  19: ['Normal', 253], 23: ['Poison', 288], 25: ['Electric', 320], 27: ['Ground', 300], 35: ['Fairy', 323],
  37: ['Fire', 299], 39: ['Normal Fairy', 270], 43: ['Grass Poison', 320], 50: ['Ground', 265], 52: ['Normal', 290],
  54: ['Water', 320], 58: ['Fire', 350], 63: ['Psychic', 310], 66: ['Fighting', 305], 74: ['Rock Ground', 300],
  92: ['Ghost Poison', 310], 95: ['Rock Ground', 385], 129: ['Water', 200], 133: ['Normal', 325], 147: ['Dragon', 300],
}

export const sample = roster.map(p => ({ ...p, type: STATS[p.id][0].split(' '), total: STATS[p.id][1] }))

const cache = new Map()

export function get(path) {
  if (!cache.has(path)) {
    const request = fetch(`https://pokeapi.co/api/v2/${path}`, { signal: AbortSignal.timeout(8000) })
      .then(res => {
        if (!res.ok) throw new Error(res.status)
        return res.json()
      })
    request.catch(() => cache.delete(path))
    cache.set(path, request)
  }
  return cache.get(path)
}

export const idFromUrl = url => Number(url.split('/').filter(Boolean).pop())
export const title = text => text[0].toUpperCase() + text.slice(1)

async function getPokemon(id) {
  const data = await get(`pokemon/${id}`)
  const types = data.types.map(t => t.type.name)
  return {
    id,
    name: title(data.species.name),
    type: types.map(title),
    color: COLORS[types[0]],
    total: data.stats.reduce((sum, s) => sum + s.base_stat, 0),
    description: '',
  }
}

export async function loadPage({ live, q, type, sort, page }) {
  let list = sample
  if (live) {
    const species = await get(`pokemon-species?limit=${MAX_ID}`)
    list = species.results.map(s => ({ id: idFromUrl(s.url), name: title(s.name) }))
  }
  if (type) {
    if (live) {
      const data = await get(`type/${type}`)
      const ids = new Set(data.pokemon.map(p => idFromUrl(p.pokemon.url)))
      list = list.filter(p => ids.has(p.id))
    } else {
      list = list.filter(p => p.type.includes(title(type)))
    }
  }
  const term = q.trim().toLowerCase().replace('#', '')
  if (term) {
    list = list.filter(p => (/^\d+$/.test(term) ? p.id === Number(term) : p.name.toLowerCase().includes(term)))
  }
  list = [...list].sort((a, b) => (sort === 'name' ? a.name.localeCompare(b.name) : a.id - b.id))

  const pages = Math.max(1, Math.ceil(list.length / 12))
  const current = Math.min(Math.max(1, page || 1), pages)
  let items = list.slice((current - 1) * 12, current * 12)
  if (live) items = await Promise.all(items.map(p => getPokemon(p.id)))
  return { items, total: list.length, pages, page: current }
}

// Sample data plus any live Pokémon the team or detail page needs
export function useKnownPokemon(ids) {
  const [extra, setExtra] = useState({})
  const [failed, setFailed] = useState({})
  const key = ids.join()

  useEffect(() => {
    ids
      .filter(id => Number.isInteger(id) && id >= 1 && id <= MAX_ID && !extra[id])
      .forEach(id => {
        getPokemon(id)
          .then(p => setExtra(old => ({ ...old, [id]: sample.find(s => s.id === id) ?? p })))
          .catch(() => setFailed(old => ({ ...old, [id]: true })))
      })
  }, [key])

  const merged = { ...extra, ...Object.fromEntries(sample.map(p => [p.id, p])) }
  return { all: Object.values(merged).sort((a, b) => a.id - b.id), failed }
}