import { advent2027 } from '../content/advent2027';
import { useAdvent } from '../lib/useAdvent';
import AdventSaves from './AdventSaves';
import LearningSaves from './LearningSaves';
import { useEffect, useState } from 'react';
import { allActivities } from '../content';
import { workflows } from '../content/workflows';
import { readTemplates, type SavedTemplate } from '../lib/templates';
import type { Collection } from '../lib/workspace';
import { useWorkspace } from '../lib/useWorkspace';
import type { Progress } from '../types';
import type { Route } from '../lib/core';
export default function WorkspaceBoard({
  progress,
  navigate,
}: {
  progress: Progress;
  navigate: (r: Route) => void;
}) {
  const { progress: campaign } = useAdvent();
  const { workspace, error, update } = useWorkspace();
  const [name, setName] = useState(''),
    [notice, setNotice] = useState('');
  const [templates, setTemplates] = useState<SavedTemplate[]>([]);
  const [selected, setSelected] = useState<Record<string, string>>({});
  useEffect(() => {
    const refresh = () => {
      try {
        setTemplates(readTemplates(localStorage));
      } catch {
        setTemplates([]);
      }
    };
    refresh();
    window.addEventListener('workspace-updated', refresh);
    window.addEventListener('storage', refresh);
    return () => {
      window.removeEventListener('workspace-updated', refresh);
      window.removeEventListener('storage', refresh);
    };
  }, []);
  const [removed, setRemoved] = useState<Collection[] | null>(null);
  const options = [
    ...advent2027
      .filter((a) => campaign[a.id]?.saved)
      .map((a) => ({ id: 'advent:' + a.id, name: '2027 discovery — ' + a.title })),
    ...workflows.map((w) => ({ id: 'workflow:' + w.id, name: 'Workflow — ' + w.title })),
    ...allActivities
      .filter((a) => progress[a.id]?.saved)
      .map((a) => ({ id: 'activity:' + a.id, name: 'Activity — ' + a.title })),
    ...templates.map((t) => ({ id: 'template:' + t.id, name: 'Prompt — ' + t.name })),
  ];
  const label = (id: string) =>
    options.find((x) => x.id === id)?.name ||
    allActivities.find((a) => 'activity:' + a.id === id)?.title ||
    advent2027.find((a) => 'advent:' + a.id === id)?.title ||
    'Unavailable saved prompt';
  const open = (id: string) => {
    if (id.startsWith('advent:'))
      navigate({ track: null, day: null, view: 'advent', door: Number(id.slice(-2)) });
    else if (id.startsWith('workflow:'))
      navigate({ track: null, day: null, view: 'workflows', workflow: id.slice(9) });
    else if (id.startsWith('activity:')) {
      const a = allActivities.find((a) => a.id === id.slice(9));
      if (a) navigate({ track: a.track, day: a.day });
    } else {
      const section = document.getElementById('personal-prompt-templates');
      section?.focus();
      section?.scrollIntoView();
    }
  };
  const addCollection = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = name.trim();
    if (!clean) {
      setNotice('Enter a collection name.');
      return;
    }
    const saved = update((s) => ({
      ...s,
      collections: [...s.collections, { id: 'collection-' + crypto.randomUUID(), name: clean, items: [] }],
    }));
    if (saved) {
      setName('');
      setNotice('Collection created.');
    }
  };
  return (
    <section className="workspace-board">
      <AdventSaves navigate={navigate} />
      <LearningSaves navigate={navigate} />
      <div className="workspace-counts" aria-label="Your local usage">
        <div>
          <strong>
            {allActivities.filter((a) => progress[a.id]?.saved).length +
              advent2027.filter((a) => campaign[a.id]?.saved).length}
          </strong>
          <span>Saved activities</span>
        </div>
        <div>
          <strong>{templates.length}</strong>
          <span>Saved prompts</span>
        </div>
        <div>
          <strong>{workspace.pinnedWorkflows.length}</strong>
          <span>Pinned workflows</span>
        </div>
        <div>
          <strong>
            {allActivities.filter((a) => progress[a.id]?.used).length +
              workspace.usedWorkflows.length +
              workspace.usedStarts.length +
              advent2027.filter((a) => campaign[a.id]?.used).length}
          </strong>
          <span>Marked used at work</span>
        </div>
      </div>
      <p className="workspace-note">
        Private browser counts reflect your own selections. They do not measure time saved or work quality.
      </p>
      {error && (
        <p className="workspace-error" role="status">
          {error}
        </p>
      )}
      {notice && <p role="status">{notice}</p>}
      <div className="workspace-columns">
        <section className="workspace-section">
          <h2>Pinned workflows</h2>
          {!workspace.pinnedWorkflows.length && <p>Open a complete workflow and choose Pin workflow.</p>}
          {workspace.pinnedWorkflows
            .slice()
            .reverse()
            .map((id) => {
              const w = workflows.find((w) => w.id === id)!;
              return (
                <div className="workspace-item" key={id}>
                  <button className="text-button" onClick={() => open('workflow:' + id)}>
                    {w.title}
                  </button>
                  <button
                    className="text-button"
                    aria-label={'Unpin ' + w.title}
                    onClick={() =>
                      update((s) => ({ ...s, pinnedWorkflows: s.pinnedWorkflows.filter((x) => x !== id) }))
                    }
                  >
                    Unpin
                  </button>
                </div>
              );
            })}
        </section>
        <section className="workspace-section">
          <h2>Recently opened workflows</h2>
          {!workspace.recentWorkflows.length && <p>Your ten most recent workflows will appear here.</p>}
          {workspace.recentWorkflows.map((id) => (
            <button className="workspace-recent" key={id} onClick={() => open('workflow:' + id)}>
              {workflows.find((w) => w.id === id)!.title}
            </button>
          ))}
          {!!workspace.recentWorkflows.length && (
            <button className="text-button" onClick={() => update((s) => ({ ...s, recentWorkflows: [] }))}>
              Clear workflow history
            </button>
          )}
        </section>
      </div>
      <section id="collections" tabIndex={-1} className="workspace-section collections-section">
        <h2>Personal collections</h2>
        <p>
          Group workflows, saved activities and prompt templates by a responsibility such as month-end
          reporting.
        </p>
        <form className="collection-form" onSubmit={addCollection}>
          <label>
            Collection name
            <input
              maxLength={80}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Month-end reporting"
              required
            />
          </label>
          <button className="button primary" type="submit">
            Create collection
          </button>
        </form>
        {workspace.collections.map((c) => (
          <article className="collection-card" key={c.id}>
            <h3>{c.name}</h3>
            <div className="collection-form">
              <label>
                {'Add to ' + c.name}
                <select
                  aria-label={'Add to ' + c.name}
                  value={selected[c.id] || ''}
                  onChange={(e) => setSelected({ ...selected, [c.id]: e.target.value })}
                >
                  <option value="">Choose a workflow, save or prompt</option>
                  {options
                    .filter((o) => !c.items.includes(o.id))
                    .map((o) => (
                      <option key={o.id} value={o.id}>
                        {o.name}
                      </option>
                    ))}
                </select>
              </label>
              <button
                className="button secondary"
                disabled={!selected[c.id]}
                onClick={() => {
                  const item = selected[c.id];
                  if (
                    update((s) => ({
                      ...s,
                      collections: s.collections.map((x) =>
                        x.id === c.id ? { ...x, items: [...new Set([...x.items, item])] } : x,
                      ),
                    }))
                  )
                    setSelected({ ...selected, [c.id]: '' });
                }}
              >
                Add item
              </button>
            </div>
            {!c.items.length && <p>This collection is ready for its first item.</p>}
            {c.items.map((id) => (
              <div className="workspace-item" key={id}>
                <button className="text-button" onClick={() => open(id)}>
                  {label(id)}
                </button>
                <button
                  className="text-button"
                  aria-label={'Remove ' + label(id) + ' from ' + c.name}
                  onClick={() =>
                    update((s) => ({
                      ...s,
                      collections: s.collections.map((x) =>
                        x.id === c.id ? { ...x, items: x.items.filter((y) => y !== id) } : x,
                      ),
                    }))
                  }
                >
                  Remove item
                </button>
              </div>
            ))}
            <button
              className="text-button"
              onClick={() => {
                const next = prompt('Rename collection', c.name);
                if (next?.trim())
                  update((s) => ({
                    ...s,
                    collections: s.collections.map((x) => (x.id === c.id ? { ...x, name: next.trim() } : x)),
                  }));
              }}
            >
              Rename collection
            </button>
            <button
              className="text-button"
              onClick={() => {
                const old = workspace.collections;
                if (update((s) => ({ ...s, collections: s.collections.filter((x) => x.id !== c.id) }))) {
                  setNotice('Collection removed. Its saved activities and prompts are still available.');
                  setRemoved(old);
                }
              }}
            >
              Remove collection
            </button>
          </article>
        ))}
        {removed && (
          <button
            className="button secondary"
            onClick={() => {
              if (
                update((s) => ({
                  ...s,
                  collections: [
                    ...s.collections,
                    ...removed.filter((c) => !s.collections.some((x) => x.id === c.id)),
                  ],
                }))
              ) {
                setRemoved(null);
                setNotice('Collection restored.');
              }
            }}
          >
            Undo collection removal
          </button>
        )}
      </section>
    </section>
  );
}
