import { learningMonths } from '../content/academy';
import { allActivities, tracks } from '../content';
import type { Progress } from '../types';
import type { Route } from '../lib/core';
export default function LearningAcademy({
  route,
  navigate,
  progress,
}: {
  route: Route;
  navigate: (r: Route) => void;
  progress: Progress;
}) {
  const today = new Date();
  const month = route.month || (today.getFullYear() === 2027 ? today.getMonth() + 1 : 1);
  const plan = learningMonths.find((m) => m.month === month)!;
  const tried = plan.activities.filter((id) => progress[id]?.tried).length;
  return (
    <section className="container phase2-page academy-page">
      <p className="eyebrow">LEARNING ACADEMY · 2027 PLAN</p>
      <h1>Learn by doing.</h1>
      <p className="page-intro">
        Four practical picks for each month. Learn a technique, try it with fictional inputs, check the result
        and keep what helps.
      </p>
      <div className="library-links">
        <button
          className="button secondary"
          onClick={() => navigate({ track: null, day: null, view: 'automation' })}
        >
          Automation Hub
        </button>
        <button
          className="button secondary"
          onClick={() => navigate({ track: null, day: null, view: 'pilot' })}
        >
          Employee pilot pack
        </button>
      </div>
      <div className="month-grid" role="group" aria-label="Monthly learning themes">
        {learningMonths.map((m) => (
          <button
            key={m.month}
            aria-pressed={plan.month === m.month}
            onClick={() => navigate({ track: null, day: null, view: 'learn', month: m.month })}
          >
            <span>{m.name}</span>
            <small>{m.theme}</small>
          </button>
        ))}
      </div>
      <section className="month-detail">
        <p className="eyebrow">{plan.name.toUpperCase()} · YOUR PACE</p>
        <h2>{plan.theme}</h2>
        <p>{plan.outcome}</p>
        <p role="status">{tried} of 4 activities marked tried</p>
        <p className="small">
          These selections reuse the existing 2026 library. Some activities return in another theme. No
          monthly completion deadline applies.
        </p>
        {plan.month === 12 && (
          <aside className="campaign-notice">
            <h3>The 2027 Advent Calendar</h3>
            <p>
              Explore 24 new discoveries, opening one per day during December 2027. These year-end activities
              and the 2026 calendar remain available too.
            </p>
            <div className="detail-actions">
              <button
                className="button primary"
                onClick={() => navigate({ track: null, day: null, view: 'advent' })}
              >
                Open Advent Calendar 2027
              </button>
              <button className="button secondary" onClick={() => navigate({ track: 'business', day: null })}>
                Open the 2026 Advent Calendar
              </button>
            </div>
          </aside>
        )}
        <div className="academy-grid">
          {plan.activities.map((id, i) => {
            const a = allActivities.find((a) => a.id === id)!;
            return (
              <article className="academy-card" key={id}>
                <p className="eyebrow">
                  {plan.activities.find((x) => !progress[x]?.tried) === id ? 'NEXT UP' : 'PICK ' + (i + 1)} ·{' '}
                  {a.minutes} MIN
                </p>
                <h3>{a.title}</h3>
                <p>{a.summary}</p>
                <p className="small">
                  {a.track === 'guided' ? 'Guided Learning' : 'Business Activities'} ·{' '}
                  {progress[id]?.tried ? 'Tried' : 'Ready to explore'}
                </p>
                <button className="button primary" onClick={() => navigate({ track: a.track, day: a.day })}>
                  Open learning activity<span className="sr-only"> {a.title}</span>
                </button>
              </article>
            );
          })}
        </div>
        <div className="library-links">
          <button
            className="button secondary"
            onClick={() => navigate({ track: null, day: null, view: 'workflows', workflow: plan.workflow })}
          >
            Apply this theme at work
          </button>
          <button
            className="button secondary"
            onClick={() => navigate({ track: null, day: null, view: 'quality' })}
          >
            Before You Send
          </button>
        </div>
      </section>
      <div className="archive-links">
        <h2>Explore the full library</h2>
        <p>
          All 48 activities remain available under their original links and calendar rules. Check each
          activity’s source date and feature alternatives before company use.
        </p>
        {tracks.map((t) => (
          <button
            className="button secondary"
            key={t.id}
            onClick={() => navigate({ track: t.id, day: null })}
          >
            {t.name}
          </button>
        ))}
      </div>
    </section>
  );
}
