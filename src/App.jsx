import { useEffect } from 'react'
import { Route, Routes, useLocation, useMatch } from 'react-router'
import Navbar from './Navbar'
import Header from './Header'
import Footer from './Footer'
import CatalogHint from './CatalogHint'
import Section from './section'
import TrainerNote from './TrainerNote'
import TeamSummary from './TeamSummary'
import TeamPage from './TeamPage'
import FaqPage from './FAQPage'
import Catalogue from './Catalogue'
import DetailPage from './DetailPage'
import ComparePage from './ComparePage'
import QuizPage from './QuizPage'
import MissingPage from './MissingPage'
import useTeam from './useTeam'
import { MAX_ID, sample, useKnownPokemon } from './pokeData'

const titles = {
  '/': 'Field guide',
  '/team': 'Team builder',
  '/compare': 'Compare',
  '/quiz': 'Quiz',
  '/faq': 'FAQ',
}

export default function App() {
  const { teamIds, pendingId, captainId, toggleMember, confirmReplace, cancelReplace, makeCaptain, clearTeam } = useTeam()
  const { pathname } = useLocation()
  const match = useMatch('/pokemon/:id')
  const id = Number(match?.params.id)
  const valid = Number.isInteger(id) && id >= 1 && id <= MAX_ID
  const { all, failed } = useKnownPokemon([...teamIds, ...(valid ? [id] : [])])

  const find = wanted => all.find(p => p.id === wanted)
  const members = teamIds.map(find).filter(Boolean)

  const pageName = match
    ? find(id)?.name ?? (valid && !failed[id] ? 'Loading' : 'Pokémon not found')
    : titles[pathname.replace(/\/+$/, '') || '/'] ?? 'Page not found'

  useEffect(() => {
    document.title = `${pageName} | Kanto Field Guide`
  }, [pageName])

  function skipToMain(e) {
    e.preventDefault()
    document.getElementById('main').focus()
  }

  const home = (
    <>
      <CatalogHint />
      <Catalogue teamIds={teamIds} captainId={captainId} onToggle={toggleMember} locked={pendingId !== null} />

      <div className="mt-10 grid items-start gap-6 md:grid-cols-2">
        <div className="min-w-0 [&>*]:mt-0!">
          <TeamSummary
            members={members}
            pendingMember={find(pendingId) ?? null}
            captainId={captainId}
            onRemove={toggleMember}
            onClear={clearTeam}
            onReplace={confirmReplace}
            onCancel={cancelReplace}
            onMakeCaptain={makeCaptain}
          />
        </div>

        <div className="min-w-0 [&>*]:mt-0!">
          <section className="min-w-0 rounded-xl border border-slate-700 bg-slate-800 p-4 text-slate-200">
            <h2 className="text-xl! font-bold! text-white!">Trainer’s Guide</h2>
              <p className="mt-2">Pick a type you like, think about early battles and check how your Pokémon evolves.</p>
          </section>
        </div>
      </div>

      <Section title="Trainer note">
        <TrainerNote roster={sample} />
      </Section>
    </>
  )

  return (
    <div className="min-h-screen bg-slate-900">
      <a
        href="#main"
        onClick={skipToMain}
        className="sr-only focus:not-sr-only focus:fixed focus:left-2 focus:top-2 focus:z-30 focus:rounded-lg focus:bg-white focus:px-4 focus:py-2 focus:text-slate-900"
      >
        Skip to main content
      </a>
      <Navbar teamCount={teamIds.length} />

      <div className="px-4 py-8 sm:py-10">
        <div className="mx-auto max-w-5xl">
          <Header />
          <main id="main" tabIndex={-1}>
            <Routes>
              <Route path="/" element={home} />
              <Route
                path="/pokemon/:id"
                element={<DetailPage teamIds={teamIds} onToggle={toggleMember} locked={pendingId !== null} />}
              />
              <Route path="/team" element={<TeamPage teamIds={teamIds} onToggle={toggleMember} onClear={clearTeam} />} />
              <Route path="/compare" element={<ComparePage teamIds={teamIds} />} />
              <Route path="/quiz" element={<QuizPage />} />
              <Route path="/faq" element={<FaqPage />} />
              <Route path="*" element={<MissingPage title="Page not found" />} />
            </Routes>
          </main>
          <Footer />
        </div>
      </div>
    </div>
  )
}