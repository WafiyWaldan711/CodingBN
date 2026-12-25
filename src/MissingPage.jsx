import { Link } from 'react-router'

export default function MissingPage({ title }) {
  return (
    <div className="space-y-4 rounded-xl border border-slate-700 bg-slate-800 p-8 text-slate-200">
      <h1 className="text-3xl font-black">{title}</h1>
      <Link to="/" className="inline-block rounded-lg bg-red-600 px-4 py-2 font-semibold text-white">
        Back to the field guide
      </Link>
    </div>
  )
}