import { useEffect, useState, useRef } from 'react';
import { emptyDraft, contributionText, type ContributionDraft, type DraftFields } from '../lib/learning';
import { useLearning } from '../lib/useLearning';
import type { Route } from '../lib/core';
import { saveBlob } from '../lib/download';
import CopyText from './CopyText';
const labels: Record<keyof DraftFields, string> = {
  title: 'Workflow title',
  task: 'Task and intended deliverable',
  department: 'Intended departments',
  tools: 'Approved tools',
  inputs: 'Inputs needed',
  steps: 'Steps and prompts',
  checks: 'Quality checks',
  fallback: 'Manual alternative',
  sources: 'Public references',
  testNotes: 'Test evidence and limitations',
};
// Keep unsaved edits in memory across internal navigation only.
const pending = new Map<string, { fields: DraftFields; selected: string }>();
export default function Community({
  route,
  navigate,
  removed,
  setRemoved,
}: {
  route: Route;
  navigate: (r: Route, replace?: boolean) => void;
  removed: ContributionDraft | null;
  setRemoved: (d: ContributionDraft | null) => void;
}) {
  const { learning, error, update, ready } = useLearning();
  const [fields, setFields] = useState<DraftFields>(emptyDraft),
    [selected, setSelected] = useState('');
  const [message, setMessage] = useState(history.state?.draftMessage || '');
  const loaded = useRef('');
  const key = route.draft || 'new';
  useEffect(() => {
    const cached = pending.get(key);
    if (cached) {
      loaded.current = key;
      setSelected(cached.selected);
      setFields(cached.fields);
      setMessage('Unsaved edits restored for this visit.');
    }
  }, [key]);
  useEffect(() => {
    if (!route.draft || !ready || loaded.current === route.draft) return;
    const d = learning.drafts.find((x) => x.id === route.draft);
    if (d) {
      setFields(d);
      setSelected(d.id);
      loaded.current = route.draft;
      setMessage(history.state?.draftMessage || '');
    } else setMessage('This local draft is not available in this browser.');
  }, [route.draft, learning.drafts, ready]);
  const dirty = Object.keys(labels).some(
    (k) =>
      fields[k as keyof DraftFields] !==
      (learning.drafts.find((d) => d.id === selected) || emptyDraft())[k as keyof DraftFields],
  );
  useEffect(() => {
    if (!ready) return;
    if (dirty) pending.set(key, { fields, selected });
    else pending.delete(key);
  }, [ready, dirty, key, fields, selected]);
  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = true;
    };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty]);
  const load = (id: string, feedback = '') => {
    pending.delete(key);
    navigate({ track: null, day: null, view: 'community', draft: id || undefined }, true);
    history.replaceState({ ...history.state, draftMessage: feedback }, '');
    setMessage(feedback);
  };
  const canReplace = () => !dirty || window.confirm('Discard the unsaved changes in this draft?');
  return (
    <section className="container phase2-page community-page">
      <p className="eyebrow">FROM THE PEOPLE, TO THE PEOPLE.</p>
      <h1>Community contributions</h1>
      <p className="page-intro">
        Prepare a useful workflow for future editorial review. Keep business records and personal details out
        of this draft.
      </p>
      <aside className="automation-notice">
        <strong>Local draft · not submitted</strong>
        <p>
          Contributions stay in this browser or in files you download. External submission is unavailable. No
          colleague contribution, approval or tenant test is claimed by this page.
        </p>
      </aside>
      <div className="library-links">
        <button
          className="button secondary"
          onClick={() => navigate({ track: null, day: null, view: 'pilot' })}
        >
          Prepare a test record
        </button>
        <button
          className="button secondary"
          onClick={() => navigate({ track: null, day: null, view: 'saved' })}
        >
          Open My Workspace
        </button>
      </div>
      <section className="workflow-step">
        <h2>Your contribution draft</h2>
        <p>Save your draft before leaving this page. Workspace backups include saved drafts.</p>
        <label>
          Saved local drafts
          <select
            aria-label="Saved local drafts"
            value={selected}
            onChange={(e) => {
              if (canReplace()) load(e.target.value);
            }}
          >
            <option value="">Start a new draft</option>
            {learning.drafts.map((d) => (
              <option key={d.id} value={d.id}>
                {d.title || 'Untitled local draft'}
              </option>
            ))}
          </select>
        </label>
        <div onChange={() => setMessage('')} className="contribution-fields">
          {Object.entries(labels).map(([key, label]) => (
            <label key={key}>
              {label}
              {['title', 'department', 'tools'].includes(key) ? (
                <input
                  aria-label={label}
                  maxLength={key === 'title' ? 150 : 2000}
                  value={fields[key as keyof DraftFields]}
                  onChange={(e) => setFields({ ...fields, [key]: e.target.value })}
                />
              ) : (
                <textarea
                  aria-label={label}
                  rows={key === 'steps' ? 6 : 3}
                  maxLength={2000}
                  value={fields[key as keyof DraftFields]}
                  onChange={(e) => setFields({ ...fields, [key]: e.target.value })}
                  placeholder={
                    key === 'testNotes' ? 'State what you actually tested and what remains unverified.' : ''
                  }
                />
              )}
            </label>
          ))}
        </div>
        {dirty && <p role="status">Unsaved edits. Save locally before navigating away.</p>}
        <div className="detail-actions">
          <button
            className="button primary"
            onClick={() => {
              const id = selected || 'contribution-' + crypto.randomUUID();
              const draft = { ...fields, id, updatedAt: new Date().toISOString() };
              if (update((s) => ({ ...s, drafts: [...s.drafts.filter((d) => d.id !== id), draft] }))) {
                load(id, 'Draft saved locally. It has not been submitted.');
              }
            }}
          >
            Save local draft
          </button>
          <button
            className="button secondary"
            onClick={() => {
              try {
                saveBlob(
                  new Blob([contributionText(fields)], { type: 'text/plain;charset=utf-8' }),
                  'smarter-work-contribution-draft.txt',
                );
                setMessage('Local draft download started. Nothing was submitted.');
              } catch {
                setMessage('Download failed. Copy the draft instead.');
              }
            }}
          >
            Download contribution draft
          </button>
          <CopyText text={contributionText(fields)} label="Copy contribution draft" />
        </div>
        {selected && (
          <button
            className="button secondary"
            onClick={() => {
              const draft = learning.drafts.find((d) => d.id === selected);
              if (
                draft &&
                canReplace() &&
                update((s) => ({ ...s, drafts: s.drafts.filter((d) => d.id !== selected) }))
              ) {
                setRemoved(draft);
                load('', 'Local draft removed. You can undo this during this visit.');
              }
            }}
          >
            Remove local draft
          </button>
        )}
        {removed && (
          <button
            className="button secondary"
            onClick={() => {
              if (
                canReplace() &&
                update((s) => ({ ...s, drafts: [...s.drafts.filter((d) => d.id !== removed.id), removed] }))
              ) {
                load(removed.id, 'Local draft restored. Nothing was submitted.');
                setRemoved(null);
              }
            }}
          >
            Undo draft removal
          </button>
        )}
        {error && (
          <p className="workspace-error" role="status">
            {error}
          </p>
        )}
        {message && <p role="status">{message}</p>}
      </section>
      <section className="workflow-step">
        <h2>Editorial review before publication</h2>
        <ol>
          <li>Check the task, source permissions, steps, manual alternative and quality checks.</li>
          <li>Verify official references and record their review date.</li>
          <li>
            Test permitted fictional cases in the intended tenant. Record actual results, failures, reviewer
            and date through the approved company process.
          </li>
          <li>
            Have an editor decide whether to publish. Apply Reviewed or Tested in Workspace labels only when
            supporting evidence exists.
          </li>
        </ol>
        <p>
          This site keeps your contribution as a draft. It does not award editorial approval or publish it
          automatically.
        </p>
      </section>
    </section>
  );
}
