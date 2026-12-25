import { useLocation } from 'react-router'

export default function Header() {
  const Title = useLocation().pathname === '/' ? 'h1' : 'p'

  return (
    <header className="mb-6 text-center">
      <Title className="text-3xl! font-bold! text-white! sm:text-5xl!">Kanto Field Guide</Title>
    </header>
  )
}