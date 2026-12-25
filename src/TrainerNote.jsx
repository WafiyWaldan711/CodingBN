import { useState } from "react";

const NOTES_KEY = "pokedex-notes-v1";
const emptyDraft = { pokemonId: "", title: "", text: "" };

function isValidNote(note) {
  return (
    note !== null &&
    typeof note === "object" &&
    typeof note.id === "number" &&
    typeof note.pokemonId === "number" &&
    typeof note.title === "string" &&
    typeof note.text === "string"
  );
}

function loadNotes() {
  try {
    const stored = localStorage.getItem(NOTES_KEY);
    if (stored === null) return [];
    const parsed = JSON.parse(stored);
    if (!Array.isArray(parsed) || !parsed.every(isValidNote)) return [];
    return parsed;
  } catch {
    return [];
  }
}

function storeNotes(notes) {
  try {
    localStorage.setItem(NOTES_KEY, JSON.stringify(notes));
  } catch {
    // Notes still work in memory when browser storage is unavailable.
  }
}

export default function TrainerNote({ roster }) {
  const [draft, setDraft] = useState(emptyDraft);
  const [notes, setNotes] = useState(loadNotes);
  const [editingId, setEditingId] = useState(null);
  const [confirmingDeleteId, setConfirmingDeleteId] = useState(null);
  const [errors, setErrors] = useState({});
  const [noteFilter, setNoteFilter] = useState("all");

  const visibleNotes =
    noteFilter === "all"
      ? notes
      : notes.filter(note => note.pokemonId === Number(noteFilter));

  // Only successful create, edit and delete actions call this
  function commitNotes(nextNotes) {
    setNotes(nextNotes);
    storeNotes(nextNotes);
  }

  function updateDraft(field, value) {
    setDraft(previous => ({ ...previous, [field]: value }));
    setErrors(previous => ({ ...previous, [field]: undefined }));
  }

  function resetForm() {
    setEditingId(null);
    setDraft(emptyDraft);
    setErrors({});
  }

  function validate() {
    const found = {};
    const title = draft.title.trim();
    const text = draft.text.trim();

    if (draft.pokemonId === "") {
      found.pokemonId = "Choose a Pokémon.";
    }

    if (title.length < 3 || title.length > 30) {
      found.title = "Title must be 3–30 characters.";
    } else if (draft.pokemonId !== "") {
      const pokemonId = Number(draft.pokemonId);
      const isDuplicate = notes.some(
        note =>
          note.id !== editingId &&
          note.pokemonId === pokemonId &&
          note.title.trim().toLowerCase() === title.toLowerCase()
      );
      if (isDuplicate) {
        found.title = "This Pokémon already has a note with that title.";
      }
    }

    if (text.length < 5 || text.length > 80) {
      found.text = "Note must be 5–80 characters.";
    }

    return found;
  }

  function handleSubmit(event) {
    event.preventDefault();
    const found = validate();

    if (Object.keys(found).length > 0) {
      // Failed validation: draft, notes and storage stay as they were
      setErrors(found);
      return;
    }

    const pokemonId = Number(draft.pokemonId);
    const title = draft.title.trim();
    const text = draft.text.trim();

    if (editingId === null) {
      commitNotes([{ id: Date.now(), pokemonId, title, text }, ...notes]);
    } else {
      commitNotes(
        notes.map(note =>
          note.id === editingId ? { ...note, pokemonId, title, text } : note
        )
      );
    }

    resetForm();
  }

  function startEdit(note) {
    setEditingId(note.id);
    setDraft({ pokemonId: String(note.pokemonId), title: note.title, text: note.text });
    setErrors({});
  }

  function confirmDelete(id) {
    commitNotes(notes.filter(note => note.id !== id));
    setConfirmingDeleteId(null);
    if (editingId === id) {
      resetForm();
    }
  }

  function getPokemonName(pokemonId) {
    return roster.find(pokemon => pokemon.id === pokemonId)?.name ?? "Unknown";
  }

  const inputClass =
    "w-full rounded-lg border border-slate-600 bg-slate-800 px-3 py-2 text-white";
  const errorClass = "text-sm font-semibold text-red-400";
  const noteLength = draft.text.trim().length;
  const hasDraft =
    draft.pokemonId !== "" || draft.title !== "" || draft.text !== "";
  const hasErrors = Object.values(errors).some(Boolean);

  return (
    <div className="grid grid-cols-1 gap-6 text-slate-200 md:grid-cols-2 md:items-start">
      {/* Left column: form */}
      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-3">
        <label htmlFor="note-pokemon" className="font-semibold">Pokemon</label>
        <select
          id="note-pokemon"
          value={draft.pokemonId}
          onChange={e => updateDraft("pokemonId", e.target.value)}
          aria-invalid={Boolean(errors.pokemonId)}
          aria-describedby={errors.pokemonId ? "note-pokemon-error" : undefined}
          className={inputClass}
        >
          <option value="">Choose a Pokemon</option>
          {roster.map(pokemon => (
            <option key={pokemon.id} value={pokemon.id}>
              {pokemon.name}
            </option>
          ))}
        </select>
        {errors.pokemonId && (
          <p id="note-pokemon-error" role="alert" className={errorClass}>
            {errors.pokemonId}
          </p>
        )}

        <label htmlFor="note-title" className="font-semibold">Title</label>
        <input
          id="note-title"
          value={draft.title}
          onChange={e => updateDraft("title", e.target.value)}
          aria-invalid={Boolean(errors.title)}
          aria-describedby={errors.title ? "note-title-error" : undefined}
          className={inputClass}
        />
        {errors.title && (
          <p id="note-title-error" role="alert" className={errorClass}>
            {errors.title}
          </p>
        )}

        <label htmlFor="note-text" className="font-semibold">Note</label>
        <textarea
          id="note-text"
          rows={3}
          value={draft.text}
          onChange={e => updateDraft("text", e.target.value)}
          aria-invalid={Boolean(errors.text)}
          aria-describedby={
            errors.text ? "note-text-count note-text-error" : "note-text-count"
          }
          className={inputClass}
        />
        <p id="note-text-count" className="text-sm text-slate-400">
          {noteLength} / 80 characters
        </p>
        {errors.text && (
          <p id="note-text-error" role="alert" className={errorClass}>
            {errors.text}
          </p>
        )}

        <div className="flex flex-wrap gap-2">
          <button
            type="submit"
            className="rounded-lg bg-indigo-600 px-4 py-2 font-semibold text-white hover:bg-indigo-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-400"
          >
            {editingId === null ? "Add note" : "Save changes"}
          </button>
          {(editingId !== null || hasDraft || hasErrors) && (
            <button
              type="button"
              onClick={resetForm}
              className="rounded-lg bg-slate-600 px-4 py-2 font-semibold text-white hover:bg-slate-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-300"
            >
              Cancel
            </button>
          )}
        </div>
      </form>

      {/* Right column: filter and saved notes */}
      <div className="flex flex-col gap-3">
        <label htmlFor="note-filter" className="font-semibold">
          Filter notes
        </label>
        <select
          id="note-filter"
          value={noteFilter}
          onChange={e => setNoteFilter(e.target.value)}
          className={inputClass}
        >
          <option value="all">All Pokémon</option>
          {roster.map(pokemon => (
            <option key={pokemon.id} value={pokemon.id}>
              {pokemon.name}
            </option>
          ))}
        </select>

        <p role="status" className="font-semibold">
          Showing {visibleNotes.length} of {notes.length} notes
        </p>

        {notes.length > 0 && visibleNotes.length === 0 && (
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-slate-300">No notes match this Pokémon.</p>
            <button
              type="button"
              onClick={() => setNoteFilter("all")}
              className="rounded-lg bg-slate-600 px-3 py-1 font-semibold text-white hover:bg-slate-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-300"
            >
              Show all notes
            </button>
          </div>
        )}

        {/* Shows about two notes, then scrolls */}
        <ul className="flex max-h-84 flex-col gap-3 overflow-y-auto pr-1">
          {visibleNotes.map(note => (
            <li
              key={note.id}
              className="rounded-xl border border-slate-700 bg-slate-800 p-4"
            >
              <p className="text-sm text-slate-400">{getPokemonName(note.pokemonId)}</p>
              <h3 className="font-bold text-white">{note.title}</h3>
              <p className="mt-1 wrap-anywhere whitespace-pre-wrap">{note.text}</p>

              {confirmingDeleteId === note.id ? (
                <div
                  role="alertdialog"
                  aria-label={`Confirm deleting ${note.title}`}
                  className="mt-3 flex flex-wrap items-center gap-2"
                >
                  <span className="font-semibold text-red-300">Delete this note?</span>
                  <button
                    type="button"
                    onClick={() => setConfirmingDeleteId(null)}
                    className="rounded-lg bg-slate-600 px-3 py-1 font-semibold text-white hover:bg-slate-500"
                  >
                    Keep note
                  </button>
                  <button
                    type="button"
                    onClick={() => confirmDelete(note.id)}
                    className="rounded-lg bg-red-600 px-3 py-1 font-semibold text-white hover:bg-red-700"
                  >
                    Delete note
                  </button>
                </div>
              ) : (
                <div className="mt-3 flex gap-2">
                  <button
                    type="button"
                    onClick={() => startEdit(note)}
                    className="rounded-lg bg-slate-600 px-3 py-1 font-semibold text-white hover:bg-slate-500"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmingDeleteId(note.id)}
                    className="rounded-lg bg-red-600 px-3 py-1 font-semibold text-white hover:bg-red-700"
                  >
                    Delete
                  </button>
                </div>
              )}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}