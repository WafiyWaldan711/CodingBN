import { useEffect, useState } from 'react'
import { sample } from './pokeData'
import { artworkUrl } from './pokemon.js'

const ROUNDS = 8
const KEY = 'pokedex.quiz.best.v1'
const button = 'rounded-lg px-4 py-3 font-semibold text-white'

const shuffle = list => {
  const copy = [...list]
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[copy[i], copy[j]] = [copy[j], copy[i]]
  }
  return copy
}

const newGame = () => ({
  rounds: shuffle(sample).slice(0, ROUNDS).map(answer => ({
    answer,
    choices: shuffle([answer, ...shuffle(sample.filter(p => p.id !== answer.id)).slice(0, 3)]),
  })),
  index: 0,
  picked: null,
  score: 0,
  streak: 0,
  bestStreak: 0,
})

function readBest() {
  try {
    return Number(localStorage.getItem(KEY)) || 0
  } catch {
    return 0
  }
}

export default function QuizPage() {
  const [game, setGame] = useState(newGame)
  const [best, setBest] = useState(readBest)
  const { rounds, index, picked, score, streak, bestStreak } = game
  const done = index === ROUNDS
  const round = rounds[index]

  function answer(choice) {
    if (picked !== null || done) return
    const correct = choice.id === round.answer.id
    const nextStreak = correct ? streak + 1 : 0
    setGame({
      ...game,
      picked: choice.id,
      score: score + (correct ? 1 : 0),
      streak: nextStreak,
      bestStreak: Math.max(bestStreak, nextStreak),
    })
  }

  function next() {
    setGame({ ...game, index: index + 1, picked: null })
  }

  useEffect(() => {
    if (!done || score <= best) return
    setBest(score)
    try {
      localStorage.setItem(KEY, score)
    } catch {}
  }, [done, score, best])

  useEffect(() => {
    function onKey(e) {
      if (done || e.repeat || e.ctrlKey || e.metaKey || e.altKey) return
      if (picked === null && ['1', '2', '3', '4'].includes(e.key)) {
        answer(round.choices[Number(e.key) - 1])
      } else if (picked !== null && e.key === 'Enter' && !e.target.closest('a, button:not([data-quiz])')) {
        e.preventDefault()
        next()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  if (done) {
    const results = [
      ['Score', `${score} / ${ROUNDS}`],
      ['Accuracy', `${Math.round((score / ROUNDS) * 100)}%`],
      ['Best streak', bestStreak],
      ['Best score', `${Math.max(best, score)} / ${ROUNDS}`],
    ]

    return (
      <div className="mx-auto max-w-md space-y-4 text-center text-slate-200">
        <h1 className="text-2xl font-bold">Results</h1>
        <table className="w-full border-collapse text-left">
          <caption className="sr-only">Quiz results</caption>
          <tbody>
            {results.map(([label, value]) => (
              <tr key={label}>
                <th scope="row" className="border border-slate-600 p-3 font-semibold">{label}</th>
                <td className="border border-slate-600 p-3 text-right">{value}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <button type="button" className={`${button} bg-red-600`} onClick={() => setGame(newGame())}>
          Play again
        </button>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-md space-y-4 text-center text-slate-200">
      <h1 className="text-2xl font-bold">Who’s that Pokémon?</h1>
      <p>Round {index + 1} of {ROUNDS} · Score {score} · Streak {streak} · Best streak {bestStreak}</p>

      <div className="rounded-xl bg-sky-100 p-4">
        <img
          key={round.answer.id}
          src={artworkUrl(round.answer.id)}
          alt={picked === null ? 'Mystery Pokémon silhouette' : round.answer.name}
          className={`mx-auto h-64 w-64 object-contain ${picked === null ? 'brightness-0' : ''}`}
        />
      </div>

      <div className="grid grid-cols-2 gap-3">
        {round.choices.map((choice, i) => {
          const isAnswer = choice.id === round.answer.id
          let style = 'bg-slate-600'
          let mark = ''
          if (picked !== null && isAnswer) {
            style = 'bg-emerald-600'
            mark = ' ✓'
          } else if (picked === choice.id) {
            style = 'bg-red-600'
            mark = ' ✗'
          }
          return (
            <button key={choice.id} type="button" data-quiz disabled={picked !== null}
              className={`${button} ${style}`} onClick={() => answer(choice)}>
              {i + 1}. {choice.name}{mark}
            </button>
          )
        })}
      </div>

      <div className="flex items-center justify-between gap-3">
        <p role="status" className="min-w-0 text-left font-bold">
          {picked !== null && (picked === round.answer.id ? 'Correct!' : `Wrong. It’s ${round.answer.name}.`)}
        </p>
        {picked !== null && (
          <button type="button" data-quiz className="quiz-next shrink-0 rounded-lg px-4 py-3 font-semibold" onClick={next}>
            {index === ROUNDS - 1 ? 'See results' : 'Next'} (Enter)
          </button>
        )}
      </div>
    </div>
  )
}