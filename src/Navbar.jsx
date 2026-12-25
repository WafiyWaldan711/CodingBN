import { Link, NavLink, useLocation } from 'react-router'
import ThemeToggle from './ThemeToggle'

const item = "rounded-lg px-3 py-2 text-sm font-semibold"

function browse() {
  setTimeout(() => document.getElementById('starters')?.scrollIntoView({}), 0)
}

export default function Navbar({ teamCount }) {
  useLocation() 
  const home = `/${sessionStorage.getItem('rosterSearch') ?? ''}`

  return (
    <nav aria-label="Main" className="pokenav sticky top-0 z-20">
      <div className="mx-auto flex max-w-5xl items-center gap-2 px-4 py-2">
        <Link to={home} className="pokedex-logo mr-3 shrink-0 text-2xl font-black tracking-wide sm:text-3xl">
          PokéDex
        </Link>
        <div className="flex flex-wrap items-center gap-1">
          <NavLink to={home} end className={item}>Field guide</NavLink>
          <NavLink to="/team" className={item}>Team builder ({teamCount}/6)</NavLink>
          <NavLink to="/compare" className={item}>Compare</NavLink>
          <NavLink to="/quiz" className={item}>Quiz</NavLink>
          <Link to={home} onClick={browse} className={item}>Browse Pokémon</Link>
          <NavLink to="/faq" className={item}>FAQ</NavLink>
        </div>
        <div className="ml-auto shrink-0">
          <ThemeToggle />
        </div>
      </div>
    </nav>
  )
}