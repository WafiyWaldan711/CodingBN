import { MAX_TEAM } from "./useTeam";

export default function TeamSummary({
  members,
  pendingMember,
  captainId,
  onRemove,
  onClear,
  onReplace,
  onCancel,
  onMakeCaptain,
}) {
  const choosing = pendingMember !== null;

  return (
    <section
      aria-label="Team summary"
      className="mt-6 rounded-xl border border-slate-700 bg-slate-800 p-4 text-slate-200"
    >
      <h2 className="text-xl! font-bold! text-white!">
        Team: {members.length} / {MAX_TEAM}
      </h2>

      {members.length === 0 && <p className="mt-2">No team members yet.</p>}

      {choosing && (
        <div role="alert" className="mt-3 rounded-lg border border-amber-400 p-3">
          <p className="font-semibold">
            Waiting to join: {pendingMember.name}. Your team is full, so choose who to replace.
          </p>
          <ul className="mt-2 flex flex-col gap-2">
            {members.map(member => (
              <li key={member.id} className="flex flex-wrap items-center justify-between gap-2">
                <span>
                  {member.name}
                  {member.id === captainId && " (Captain)"}
                </span>
                <button
                  type="button"
                  onClick={() => onReplace(member.id)}
                  className="rounded-lg bg-amber-500 px-3 py-1 font-semibold text-white hover:bg-amber-600"
                >
                  Replace {member.name}
                </button>
              </li>
            ))}
          </ul>
          <button
            type="button"
            onClick={onCancel}
            className="mt-3 rounded-lg bg-slate-600 px-3 py-1 font-semibold text-white hover:bg-slate-500"
          >
            Cancel
          </button>
        </div>
      )}

      {!choosing && members.length > 0 && (
        <ul className="mt-3 flex flex-col gap-2">
          {members.map((member, index) => {
            const isCaptain = member.id === captainId;
            return (
              <li key={member.id} className="flex flex-wrap items-center justify-between gap-2">
                <span>
                  {index + 1}. {member.name}
                  {isCaptain && (
                    <span className="ml-2 rounded-full bg-amber-400 px-2 py-0.5 text-xs font-bold text-slate-900">
                      Captain
                    </span>
                  )}
                </span>
                <span className="flex gap-2">
                  <button
                    type="button"
                    aria-pressed={isCaptain}
                    disabled={isCaptain}
                    onClick={() => onMakeCaptain(member.id)}
                    className="rounded-lg bg-indigo-600 px-3 py-1 font-semibold text-white hover:bg-indigo-800 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    Make captain
                  </button>
                  <button
                    type="button"
                    onClick={() => onRemove(member.id)}
                    className="rounded-lg bg-red-600 px-3 py-1 font-semibold text-white hover:bg-red-700"
                  >
                    Remove
                  </button>
                </span>
              </li>
            );
          })}
        </ul>
      )}

      {choosing && members.length > 0 && (
        <p className="mt-2 text-sm text-slate-400">
          Make captain, Remove and Clear team are disabled until you replace a member or cancel.
        </p>
      )}

      {members.length > 0 && (
        <button
          type="button"
          onClick={onClear}
          disabled={choosing}
          className="mt-3 rounded-lg bg-slate-600 px-3 py-1 font-semibold text-white hover:bg-slate-500 disabled:cursor-not-allowed disabled:opacity-40"
        >
          Clear team
        </button>
      )}
    </section>
  );
}