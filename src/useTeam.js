import { useEffect, useState } from 'react'

const KEY = 'pokedex.team.v1'
export const MAX_TEAM = 6

function read() {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY))
    const ids = [...new Set(saved.ids.filter(id => Number.isInteger(id) && id >= 1 && id <= 1025))].slice(0, 6)
    return { ids, captain: ids.includes(saved.captain) ? saved.captain : null }
  } catch {
    return { ids: [], captain: null }
  }
}

export default function useTeam() {
  const [team, setTeam] = useState(read)

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(team))
    } catch {}
  }, [team])

  function toggleMember(id) {
    setTeam(({ ids, captain }) => {
      if (ids.includes(id)) {
        return { ids: ids.filter(x => x !== id), captain: captain === id ? null : captain }
      }
      return { ids: ids.length < 6 ? [...ids, id] : ids, captain }
    })
  }

  function clearTeam() {
    if (window.confirm('Clear your whole team?')) setTeam({ ids: [], captain: null })
  }

  return {
    teamIds: team.ids,
    captainId: team.captain,
    pendingId: null,
    toggleMember,
    clearTeam,
    makeCaptain: id => setTeam(t => (t.ids.includes(id) ? { ...t, captain: id } : t)),
    confirmReplace: () => {},
    cancelReplace: () => {},
  }
}