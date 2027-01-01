import { useListState, returnToList } from '../lib/navigation';
import { WorkflowCards } from './WorkflowCards';
import { useEffect, useState } from 'react';
import {
  workflows,
  workflowDepartments,
  departmentNotes,
  workflowMatches,
  workflowReferences,
  appLinks,
  workflowText,
  type Workflow,
} from '../content/workflows';
import { allActivities } from '../content';
import type { Route } from '../lib/core';
import { useWorkspace } from '../lib/useWorkspace';
import { saveBlob } from '../lib/download';
import CopyText from './CopyText';
import QualityPanel from './QualityPanel';
import WorkflowCustomise from './WorkflowCustomise';
import FillBlanks from './FillBlanks';
export function WorkflowDetail({
  workflow: w,
  navigate,
  department,
}: {
  workflow: Workflow;
  navigate: (r: Route) => void;
  department?: string;
}) {
  const positionKey = 'smarter-work:position:' + w.id;
  const [position, setPosition] = useState(() => {
    if (!history.state?.resume) return 'complete';
    try {
      return sessionStorage.getItem(positionKey) || 'complete';
    } catch {
      return 'complete';
    }
  });
  const [openStep, setOpenStep] = useState<number | null>(/^[0-2]$/.test(position) ? Number(position) : 0);
  const mode = position === 'quick' ? 'quick' : 'complete';
  const setMode = (value: string) => {
    setPosition(value);
    try {
      sessionStorage.setItem(positionKey, value);
    } catch {
      /* Keep the current selection in memory. */
    }
  };
  useEffect(() => {
    if (history.state?.resume && /^[0-2]$/.test(position)) {
      const step = document.getElementById('step-' + position);
      step?.focus();
      step?.scrollIntoView();
    }
  }, [w.id]);
  const { workspace, error, update } = useWorkspace();
  const [notice, setNotice] = useState('');
  useEffect(() => {
    update((s) => ({
      ...s,
      recentWorkflows: [w.id, ...s.recentWorkflows.filter((id) => id !== w.id)].slice(0, 10),
    }));
  }, [w.id, update]);
  const pinned = workspace.pinnedWorkflows.includes(w.id),
    used = workspace.usedWorkflows.includes(w.id);
  const toggle = (key: 'pinnedWorkflows' | 'usedWorkflows') =>
    update((s) => ({
      ...s,
      [key]: s[key].includes(w.id) ? s[key].filter((id) => id !== w.id) : [...s[key], w.id],
    }));
  return (
    <section className="container phase2-page workflow-detail">
      <button
        className="text-button"
        onClick={() =>
          returnToList(
            { track: null, day: null, view: 'workflows', ...(department ? { department } : {}) },
            navigate,
          )
        }
      >
        ← Back to workflows
      </button>
      <p className="eyebrow">FROM INPUT TO CHECKED DELIVERABLE</p>
      <h1>{w.title}</h1>
      <p className="page-intro">{w.summary}</p>
      <div className="detail-actions">
        <button className="button primary" aria-pressed={pinned} onClick={() => toggle('pinnedWorkflows')}>
          {pinned ? 'Pinned to My Workspace' : 'Pin workflow'}
        </button>
        <button className="button secondary" aria-pressed={used} onClick={() => toggle('usedWorkflows')}>
          {used ? 'Used in my work' : 'Mark workflow as used'}
        </button>
        <button
          className="button secondary"
          onClick={() => {
            try {
              saveBlob(
                new Blob([workflowText(w)], { type: 'text/plain;charset=utf-8' }),
                `smarter-work-${w.id}-guide.txt`,
              );
              setNotice('Workflow guide download started.');
            } catch {
              setNotice('Download could not start. Copy the individual prompts instead.');
            }
          }}
        >
          Download workflow guide
        </button>
        <CopyText text={window.location.href} label="Copy workflow link" />
      </div>
      {error && (
        <p className="workspace-error" role="status">
          {error}
        </p>
      )}
      {notice && <p role="status">{notice}</p>}
      <div className="workflow-overview">
        <div>
          <h2>Have ready</h2>
          <ul>
            {w.inputs.map((x) => (
              <li key={x}>{x}</li>
            ))}
          </ul>
          <p>Use permitted sources in your approved Google applications.</p>
        </div>
        <div>
          <h2>Your deliverable</h2>
          <p>{w.deliverable}.</p>
          <p>
            {w.tools.join(' → ')} · {w.minutes} min complete / {w.quickMinutes} min quick draft
          </p>
          <p className="small">Planning estimates include a review checkpoint. Actual time varies.</p>
        </div>
      </div>
      <div className="path-choice" role="group" aria-label="Workflow path">
        <button aria-pressed={mode === 'quick'} onClick={() => setMode('quick')}>
          Quick
        </button>
        <button aria-pressed={mode === 'complete'} onClick={() => setMode('complete')}>
          Complete
        </button>
      </div>
      {mode === 'quick' ? (
        <section className="workflow-step">
          <p className="eyebrow">A COMPACT START</p>
          <h2>Draft the essentials</h2>
          <p>
            Use this when the inputs are already clear. Review against the checkpoints below before using the
            draft.
          </p>
          <pre>{w.quickPrompt}</pre>
          <CopyText text={w.quickPrompt} label="Copy quick prompt" />
          <FillBlanks key={w.id} prompt={w.quickPrompt} />
          <ul>
            {w.steps.map((s) => (
              <li key={s.title}>{s.check}</li>
            ))}
          </ul>
          <WorkflowCustomise
            workflowId={w.id}
            title={w.title}
            base={w.quickPrompt}
            checks={w.steps.map((s) => s.check)}
          />
        </section>
      ) : (
        w.steps.map((s, i) => (
          <section
            className="workflow-step"
            id={'step-' + i}
            tabIndex={-1}
            onFocus={(event) => {
              if (!event.target.matches('.mobile-step')) setMode(String(i));
            }}
            key={s.title}
          >
            <button
              className="mobile-step"
              aria-expanded={openStep === i}
              aria-controls={'body-' + i}
              onClick={() => {
                setOpenStep(openStep === i ? null : i);
                setMode(String(i));
              }}
            >
              Step {i + 1} · {s.title}
            </button>
            <div id={'body-' + i} className={openStep === i ? 'step-body' : 'step-body closed'}>
              <p className="eyebrow">
                STEP {i + 1} · {s.tool}
              </p>
              <h2>{s.title}</h2>
              <p>
                <strong>Use</strong>{' '}
                {i === 0
                  ? 'The original inputs listed above.'
                  : w.steps[i - 1].output + ' from the previous step, reviewed before continuing.'}
              </p>
              <pre>{s.prompt}</pre>
              <div className="detail-actions">
                <CopyText text={s.prompt} label={`Copy step ${i + 1} prompt`} />
                <a className="button secondary" href={appLinks[s.tool]} target="_blank" rel="noreferrer">
                  Open {s.tool} ↗
                </a>
              </div>
              <FillBlanks prompt={s.prompt} />
              <p>
                <strong>Keep</strong> {s.output}.
              </p>
              <p className="review-check">
                <strong>Check before continuing</strong> {s.check}
              </p>
              <WorkflowCustomise
                workflowId={w.id}
                title={`${w.title}: ${s.title}`}
                base={s.prompt}
                checks={[s.check]}
              />
            </div>
          </section>
        ))
      )}
      <details className="workflow-extra">
        <summary>Reusable output template</summary>
        <pre>{w.template}</pre>
        <CopyText text={w.template} label="Copy workflow output template" />
      </details>
      <details className="workflow-extra">
        <summary>Try a fictional example</summary>
        <p>
          Training material only. This example does not describe company policy or a proven company workflow.
        </p>
        <pre>{w.sample}</pre>
        <CopyText text={w.sample} label="Copy fictional inputs" />
        <details>
          <summary>Reveal the worked explanation</summary>
          <p>{w.answer}</p>
        </details>
      </details>
      <details className="workflow-extra">
        <summary>Final review before you send</summary>
        <QualityPanel key={w.id} initial={w.quality} />
      </details>
      <details className="workflow-extra">
        <summary>Help, related lessons and official guidance</summary>
        <h2>If a feature is unavailable</h2>
        <p>{w.fallback}</p>
        <h2>Build the underlying skill</h2>
        <div className="detail-actions">
          {w.related.map((id) => {
            const a = allActivities.find((x) => x.id === id)!;
            return (
              <button
                className="button secondary"
                key={id}
                onClick={() => navigate({ track: a.track, day: a.day })}
              >
                {a.title}
              </button>
            );
          })}
        </div>
        <h2>Official guidance</h2>
        {workflowReferences
          .filter((r) => w.tools.some((t) => r.title.includes(t)))
          .map((r) => (
            <p key={r.url}>
              <a href={r.url} target="_blank" rel="noreferrer">
                {r.title} ↗
              </a>
            </p>
          ))}
        <p className="small">
          Documentation checked {w.checked}. Company tenant execution remains unverified. Availability depends
          on your plan and settings.
        </p>
      </details>
    </section>
  );
}
export default function WorkflowLibrary({ route, navigate }: { route: Route; navigate: (r: Route) => void }) {
  const [query, setQuery] = useListState('query', ''),
    [tool, setTool] = useListState('tool', '');
  const [max, setMax] = useListState('max', 0);
  const w = workflows.find((x) => x.id === route.workflow);
  if (w) return <WorkflowDetail key={w.id} workflow={w} navigate={navigate} department={route.department} />;
  const items = workflows.filter((w) => workflowMatches(w, query, route.department, tool, max));
  return (
    <section className="container phase2-page">
      <p className="eyebrow">A USEFUL RESULT, STEP BY STEP</p>
      <h1>Workflow library</h1>
      <p className="page-intro">
        Ten complete business workflows. Start with the inputs, move between your approved tools and check the
        result before using it.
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
          onClick={() => navigate({ track: null, day: null, view: 'discover' })}
        >
          Find activities and templates
        </button>
        <button
          className="button secondary"
          onClick={() => navigate({ track: null, day: null, view: 'quality' })}
        >
          Before You Send
        </button>
      </div>
      <div className="workflow-filters">
        <label>
          Search workflows
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Try reporting, invoice or handover"
          />
        </label>
        <label>
          Department hub
          <select
            aria-label="Department hub"
            value={route.department || ''}
            onChange={(e) =>
              navigate({
                track: null,
                day: null,
                view: 'workflows',
                ...(e.target.value ? { department: e.target.value } : {}),
              })
            }
          >
            <option value="">All departments</option>
            {workflowDepartments.map((d) => (
              <option key={d}>{d}</option>
            ))}
          </select>
        </label>
        <label>
          Google tool
          <select aria-label="Google tool" value={tool} onChange={(e) => setTool(e.target.value)}>
            <option value="">All tools</option>
            {Object.keys(appLinks).map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
        </label>
        <label>
          Complete workflow time
          <select
            aria-label="Complete workflow time"
            value={max}
            onChange={(e) => setMax(Number(e.target.value))}
          >
            <option value={0}>Any duration</option>
            <option value={20}>Up to 20 min</option>
            <option value={30}>Up to 30 min</option>
          </select>
        </label>
      </div>
      {route.department && (
        <aside className="department-hub">
          <p className="eyebrow">DEPARTMENT HUB</p>
          <h2>{route.department}</h2>
          <p>{departmentNotes[route.department]}</p>
          <p>Everyone can explore this collection. Choose a different department whenever it helps.</p>
        </aside>
      )}
      <p role="status">{items.length} complete workflows</p>
      {items.length ? (
        <WorkflowCards
          items={items}
          navigate={(r) => navigate({ ...r, ...(route.department ? { department: route.department } : {}) })}
        />
      ) : (
        <div className="workflow-step">
          <h2>No matching workflows</h2>
          <p>Try a broader task, department or tool.</p>
          <button
            className="button secondary"
            onClick={() => {
              setQuery('');
              setTool('');
              setMax(0);
              navigate({ track: null, day: null, view: 'workflows' });
            }}
          >
            Clear workflow filters
          </button>
        </div>
      )}
    </section>
  );
}
