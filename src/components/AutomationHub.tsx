import { Mail, Clock3, CalendarCheck, FileText } from 'lucide-react';
import { useState } from 'react';
import {
  automationRecipes,
  automationSafety,
  studioSources,
  recipeText,
  setupOnlyNote,
} from '../content/automation';
import { allActivities } from '../content';
import type { Route } from '../lib/core';
import { useLearning } from '../lib/useLearning';
import { saveBlob } from '../lib/download';
import CopyText from './CopyText';
const recipeIcons = { Email: Mail, Scheduled: Clock3, Meeting: CalendarCheck, Document: FileText };
import { useListState, returnToList } from '../lib/navigation';
export default function AutomationHub({ route, navigate }: { route: Route; navigate: (r: Route) => void }) {
  const [query, setQuery] = useListState('query', ''),
    [kind, setKind] = useListState('kind', '');
  const [message, setMessage] = useState('');
  const { learning, error, update } = useLearning();
  const r = automationRecipes.find((r) => r.id === route.recipe);
  const items = automationRecipes.filter(
    (r) =>
      (!kind || r.kind === kind) &&
      [r.title, r.summary, r.starter].join(' ').toLowerCase().includes(query.toLowerCase().trim()),
  );
  if (!r)
    return (
      <section className="container phase2-page automation-page">
        <p className="eyebrow">WORKSPACE STUDIO · PRACTICAL RECIPES</p>
        <h1>Automation Hub</h1>
        <p className="page-intro">
          Start small, inspect every action and keep a human review point. These are instructions for your
          approved Google tools. This site does not connect to or run your flows.
        </p>
        <aside className="automation-notice">
          <strong>Test runs take real actions in Studio.</strong>
          <p>
            Use fictional inputs and learner-owned files. The recipes send training notifications only to you.
            Review access and scope before testing.
          </p>
        </aside>
        <div className="library-links">
          <button
            className="button secondary"
            onClick={() => navigate({ track: null, day: null, view: 'learn', month: 9 })}
          >
            Learn automation step by step
          </button>
          <button
            className="button secondary"
            onClick={() => navigate({ track: null, day: null, view: 'pilot' })}
          >
            Pilot and troubleshooting
          </button>
        </div>
        <div className="automation-filters">
          <label>
            Search recipes
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Try inbox, request or reminder"
            />
          </label>
          <label>
            Recipe type
            <select aria-label="Recipe type" value={kind} onChange={(e) => setKind(e.target.value)}>
              <option value="">All types</option>
              {['Email', 'Scheduled', 'Meeting', 'Document'].map((x) => (
                <option key={x}>{x}</option>
              ))}
            </select>
          </label>
        </div>
        <p role="status">{items.length} automation recipes</p>
        <div className="automation-grid">
          {items.map((r) => {
            const Icon = recipeIcons[r.kind];
            return (
              <article className="automation-card" key={r.id}>
                <div className="card-category">
                  <Icon size={20} aria-hidden="true" />
                  <span className="eyebrow">{r.kind} · Studio access required</span>
                </div>
                <h2>{r.title}</h2>
                <p>{r.summary}</p>
                <p className="small">Company testing pending · Starter · {r.starter}</p>
                <button
                  className="button primary"
                  onClick={() => navigate({ track: null, day: null, view: 'automation', recipe: r.id })}
                >
                  Open recipe<span className="sr-only"> {r.title}</span>
                </button>
              </article>
            );
          })}
        </div>
        {!items.length && (
          <div className="workflow-step">
            <h2>No matching recipes</h2>
            <button
              className="button secondary"
              onClick={() => {
                setQuery('');
                setKind('');
              }}
            >
              Clear recipe filters
            </button>
          </div>
        )}
      </section>
    );
  const saved = learning.savedRecipes.includes(r.id);
  const a = allActivities.find((a) => a.id === r.related)!;
  return (
    <section className="container phase2-page automation-page">
      <button
        className="text-button phase3-back"
        onClick={() => returnToList({ track: null, day: null, view: 'automation' }, navigate)}
      >
        ← Back to Automation Hub
      </button>
      <p className="eyebrow">RECIPE · DOCUMENTATION CHECKED 29 DECEMBER 2026</p>
      <h1>{r.title}</h1>
      <p className="page-intro">{r.summary}</p>
      <p>
        Company tenant execution is unverified. Availability depends on your organisation, plan and enabled
        steps.
      </p>
      <div className="detail-actions">
        <button
          className="button primary"
          aria-pressed={saved}
          onClick={() =>
            update((s) => ({
              ...s,
              savedRecipes: s.savedRecipes.includes(r.id)
                ? s.savedRecipes.filter((id) => id !== r.id)
                : [...s.savedRecipes, r.id],
            }))
          }
        >
          {saved ? 'Recipe saved' : 'Save recipe'}
        </button>
        <button
          className="button secondary"
          onClick={() => {
            try {
              saveBlob(
                new Blob([recipeText(r)], { type: 'text/plain;charset=utf-8' }),
                `smarter-work-${r.id}-recipe.txt`,
              );
              setMessage('Recipe guide download started.');
            } catch {
              setMessage('Download failed. Copy the instructions instead.');
            }
          }}
        >
          Download recipe guide
        </button>
        <a
          className="button secondary"
          href="https://studio.workspace.google.com/"
          target="_blank"
          rel="noreferrer"
        >
          Open Workspace Studio ↗
        </a>
      </div>
      {error && (
        <p className="workspace-error" role="status">
          {error}
        </p>
      )}
      {message && <p role="status">{message}</p>}
      <section className="workflow-step">
        <h2>Before you build</h2>
        <ul>
          {r.inputs.map((x) => (
            <li key={x}>{x}</li>
          ))}
        </ul>
        <p className="review-check">
          A Studio test run performs real actions. Inspect sources, destinations and the narrow starter before
          starting one. No flow is executed from this page.
        </p>
        <h3>Starter · {r.starter}</h3>
        <p>{r.setup}</p>
        <h3>Build and inspect</h3>
        <ol>
          {r.steps.map((s) => (
            <li key={s}>{s}</li>
          ))}
        </ol>
        <h3>Draft instructions</h3>
        {r.setupOnly && <p>{setupOnlyNote}</p>}
        <pre>{r.prompt}</pre>
        <CopyText text={r.prompt} label="Copy recipe instructions" />
        <p className="small">
          Inspect the generated flow. Insert real variable chips through Studio’s picker instead of leaving
          bracketed labels as literal text.
        </p>
      </section>
      <section className="workflow-step">
        <h2>Test with fictional inputs</h2>
        <p>
          Run each case separately in Studio only after checking the scope. Record actual outcomes in your
          approved test record. Expected outcomes below are a test plan. Check starter filtering separately
          from step tests. For an excluded input, inspect whether a new controlled event starts the flow
          during a brief, reviewed test window, then turn it off. A manual test alone does not establish
          starter coverage.
        </p>
        {r.tests.map((t) => (
          <article className="recipe-test" key={t.name}>
            <h3>{t.name}</h3>
            <pre>{t.input}</pre>
            <CopyText text={t.input} label={'Copy test input — ' + t.name} />
            <details>
              <summary>Show expected outcome</summary>
              <p>{t.expected}</p>
            </details>
          </article>
        ))}
      </section>
      <section className="workflow-step">
        <h2>Human review, approval and disabling</h2>
        <ul>
          {automationSafety.map((x) => (
            <li key={x}>{x}</li>
          ))}
        </ul>
        <p>
          The manual starter can be beta-only. These recipes use the starter shown above. If it or a required
          AI step is missing, use the alternative below.
        </p>
        <h3>Manual alternative</h3>
        <p>{r.manual}</p>
        <button className="button secondary" onClick={() => navigate({ track: a.track, day: a.day })}>
          Practise the underlying skill
        </button>
      </section>
      <section className="workflow-step">
        <h2>Official Google guidance</h2>
        {studioSources.map((s) => (
          <p key={s.url}>
            <a href={s.url} target="_blank" rel="noreferrer">
              {s.title} ↗
            </a>
          </p>
        ))}
      </section>
    </section>
  );
}
