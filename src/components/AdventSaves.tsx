import { advent2027 } from '../content/advent2027';
import { useAdvent } from '../lib/useAdvent';
import { adventAvailable, adventPromoted } from '../lib/advent';
import type { Route } from '../lib/core';
export default function AdventSaves({ navigate }: { navigate: (r: Route) => void }) {
  const { progress, error } = useAdvent();
  const items = advent2027.filter((a) => progress[a.id]?.saved);
  if (!items.length && !error && !adventPromoted(new Date(), __REVIEW__)) return null;
  return (
    <section className={'workspace-section advent-saves ' + (!items.length && !error ? 'empty-saves' : '')}>
      <h2>Saved 2027 discoveries</h2>
      {error && <p role="status">{error}</p>}
      {!items.length && (
        <p>Save an available 2027 discovery to keep it here. Your 2026 saved activities remain below.</p>
      )}
      {items.map((a) => (
        <div className="workspace-item" key={a.id}>
          <button
            className="text-button"
            onClick={() => navigate({ track: null, day: null, view: 'advent', door: a.day })}
          >
            {a.title}
          </button>
          <span className="small">
            {adventAvailable(a.day, new Date(), __REVIEW__)
              ? '2027 · Available'
              : `Opens December ${a.day}, 2027`}
          </span>
        </div>
      ))}
      <button
        className="button secondary"
        onClick={() => navigate({ track: null, day: null, view: 'advent' })}
      >
        Open Advent Calendar 2027
      </button>
    </section>
  );
}
