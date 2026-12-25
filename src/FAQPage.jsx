const faqs = [
  {
    title: "Team help",
    text: "Select the Pokémon you want on your team. You can have up to 6.",
  },
  {
    title: "Roster help",
    text: "The field guide covers 1,025 Pokémon, with a 25-Pokémon classroom sample as a backup.",
  },
]

export default function FaqPage() {
  return (
    <div className="faq-page mx-auto mt-8 max-w-3xl space-y-4">
      <h1 className="text-center text-3xl! font-bold! text-white!">FAQ</h1>

      {faqs.map(faq => (
        <article key={faq.title} className="rounded-xl border border-slate-700 bg-slate-800 p-6 text-slate-300">
          <h2 className="mb-2 text-lg font-bold">{faq.title}</h2>
          <p>{faq.text}</p>
        </article>
      ))}
    </div>
  )
}