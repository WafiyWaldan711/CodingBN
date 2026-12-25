export default function Section({ id, title, children }) {
  return (
    <section id={id} className="mt-10 scroll-mt-6 space-y-4">
      <h2 className="text-center text-3xl! font-bold! text-white!">{title}</h2>
      {children}
    </section>
  )
}