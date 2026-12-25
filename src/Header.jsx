import { useLocation } from 'react-router'

const hidden = ['/team', '/compare', '/quiz', '/faq']

export default function Header() {
  const path = useLocation().pathname.replace(/\/+$/, '') || '/'
  if (hidden.includes(path)) return null

  const Title = path === '/' ? 'h1' : 'p'

  return (
    <header className="mb-6 text-center">
      <Title className="text-3xl! font-bold! text-white! sm:text-5xl!">Kanto Field Guide</Title>
    </header>
  )
}