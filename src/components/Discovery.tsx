import { journeys, starts } from '../content/starts';
import { useListState, readRecent, taskName, clearRecent } from '../lib/navigation';
import { advent2027 } from '../content/advent2027';
import { automationRecipes } from '../content/automation';
import { adventAvailable } from '../lib/advent';
import { newFilters, TaskShortcuts, ExtraFilters } from './DiscoveryFilters';
import { readCampaign } from '../lib/advent';
import { useLearning } from '../lib/useLearning';
import { readLearning } from '../lib/learning';
import { restoreBackup } from '../lib/restore';
import { lazy } from 'react';
const WorkspaceBoard = lazy(() => import('./WorkspaceBoard'));
import { readWorkspace } from '../lib/workspace';
import { workflows, workflowMatches } from '../content/workflows';
import { WorkflowCards } from './WorkflowCards';
import PersonalTemplates from './PersonalTemplates';
import { readTemplates, workspaceBackup, maxBackupBytes } from '../lib/templates';
import { findStarts, closestMatches } from '../lib/search';
import { useMemo, useRef, useState } from 'react';
import { ArrowRight, Bookmark, Download, Search, Upload } from 'lucide-react';
import { allActivities, tracks } from '../content';
import { tasks } from '../content/work';
import type { Activity, Filters, Progress, TaskId } from '../types';
import { filterActivities, isUnlocked, type Route } from '../lib/core';
import { saveBlob } from '../lib/download';

export default function Discovery({
  mode,
  initialQuery,
  now,
  review,
  progress,
  navigate,
  onImport,
  notify,
}: {
  initialQuery?: string;
  mode: 'discover' | 'saved' | 'toolkit';
  now: Date;
  review: boolean;
  progress: Progress;
  navigate: (route: Route) => void;
  onImport: (progress: Progress) => void;
  notify: (text: string) => void;
}) {
  const { learning } = useLearning();
  const [filters, setFilters] = useListState<Filters>('filters', {
    ...newFilters(),
    search: initialQuery || '',
  });
  const [trackId, setTrackId] = useListState('trackId', '');
  const input = useRef<HTMLInputElement>(null);
  const [backupMessage, setBackupMessage] = useState('');
  const [expanded, setExpanded] = useListState('expanded', !initialQuery && window.innerWidth > 760);
  const [recent, setRecent] = useState(() => readRecent(now, review));
  const [showFilters, setShowFilters] = useListState('showFilters', !initialQuery && window.innerWidth > 760);
  const patch = (value: Partial<Filters>) => {
    setExpanded(false);
    setFilters({ ...filters, ...value });
  };
  const list = filterActivities(
    allActivities.filter((a) => !trackId || a.track === trackId),
    { ...filters, savedOnly: mode === 'saved' },
    progress,
    now,
    review,
  ).sort((a, b) => Number(isUnlocked(b.day, now, review)) - Number(isUnlocked(a.day, now, review)));
  const curated = tasks.map((t) => ({
    task: t,
    activity: allActivities.find((a) => a.track === 'business' && a.day === t.day)!,
  }));
  const words = filters.search
    .trim()
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter(Boolean);
  const general = mode === 'discover' && !trackId && !filters.task && !filters.level;
  const matches = (text: string) => words.every((w) => text.toLowerCase().includes(w));
  const complete = general
    ? workflows.filter((w) =>
        workflowMatches(w, filters.search, filters.department, filters.tool, filters.maxMinutes),
      )
    : [];
  const discoveries =
    general && words.length
      ? advent2027.filter(
          (a) =>
            matches([a.title, a.summary, ...a.tools, ...a.departments, '2027'].join(' ')) &&
            (!filters.department ||
              a.departments.includes(filters.department) ||
              a.departments.includes('Everyone')) &&
            (!filters.tool || a.tools.some((t) => t.includes(filters.tool))) &&
            (!filters.maxMinutes || a.minutes <= filters.maxMinutes),
        )
      : [];
  const recipes =
    general &&
    words.length &&
    !filters.department &&
    !filters.maxMinutes &&
    (!filters.tool || filters.tool === 'Workspace Studio')
      ? automationRecipes.filter((a) =>
          matches([a.title, a.summary, a.kind, 'automation Workspace Studio'].join(' ')),
        )
      : [];
  const journey =
    general && !filters.tool && !filters.department && !filters.maxMinutes
      ? journeys.find((j) => j.query === filters.search.toLowerCase().trim())
      : undefined;
  const suggestions = journey ? starts.filter((s) => s.query === journey.query) : [];
  const visible = mode === 'saved' || expanded ? list : list.slice(0, 3);
  const plainSearch =
    general && words.length > 0 && !filters.tool && !filters.department && !filters.maxMinutes;
  const quick = useMemo(
    () => (plainSearch && !journey ? findStarts(filters.search) : []),
    [plainSearch, journey, filters.search],
  );
  const more = discoveries.length + recipes.length + complete.length + quick.length + suggestions.length;
  const nothingFound = !list.length && !more;
  // An empty lesson section is only noise in search. My Workspace keeps it, because its menu links there.
  const showLessons = list.length > 0 || mode === 'saved';
  const filtered = !!(
    trackId ||
    filters.task ||
    filters.level ||
    filters.tool ||
    filters.department ||
    filters.maxMinutes
  );
  const closest = useMemo(
    () => (plainSearch && nothingFound ? closestMatches(filters.search) : null),
    [plainSearch, nothingFound, filters.search],
  );
  const hasClosest =
    !!closest && closest.starts.length + closest.workflows.length + closest.activities.length > 0;
  const openStart = (id: string) => navigate({ track: null, day: null, view: 'toolkit', start: id });
  async function importFile(file?: File) {
    if (!file) return;
    try {
      if (file.size > maxBackupBytes) throw new Error('Choose a backup of 10 MB or less.');
      const progress = restoreBackup(localStorage, await file.text());
      onImport(progress);
      window.dispatchEvent(new Event('workspace-updated'));
      setBackupMessage('Backup imported. Existing flags were kept and incoming flags were added.');
      notify('Toolkit backup imported.');
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Backup could not be imported.';
      setBackupMessage(message);
      notify(message);
    } finally {
      if (input.current) input.current.value = '';
    }
  }
  return (
    <section className={'container discovery-page ' + mode}>
      <div className="discovery-heading">
        <p className="eyebrow">{mode === 'toolkit' ? 'USEFUL THROUGHOUT THE YEAR' : 'SMARTER WORK'}</p>
        <h1>
          {mode === 'saved'
            ? 'My Workspace.'
            : mode === 'toolkit'
              ? 'Help with my work today.'
              : 'Find help with a task.'}
        </h1>
        <p>
          {mode === 'saved'
            ? 'Your saved work, prompts and drafts stay in this browser.'
            : mode === 'toolkit'
              ? 'Pick a task to get one ready-made prompt. For a whole job in several steps, use Workflows.'
              : 'Quick templates give you one prompt. Workflows cover a whole job. Lessons let you practise first.'}
        </p>
      </div>
      {mode === 'saved' && (
        <>
          {!!recent.length && (
            <section className="recent-tasks">
              <h2>Recently opened</h2>
              <div>
                {recent.map((item) => (
                  <button
                    key={JSON.stringify(item)}
                    aria-label={'Reopen ' + taskName(item)}
                    onClick={() => navigate(item)}
                  >
                    {taskName(item)}
                    <ArrowRight size={16} />
                  </button>
                ))}
              </div>
              <button
                className="text-button"
                onClick={() => {
                  try {
                    clearRecent();
                    setRecent([]);
                  } catch {
                    notify('Unable to clear recent items.');
                  }
                }}
              >
                Clear recent items
              </button>
            </section>
          )}
          <nav className="workspace-jumps" aria-label="Go to workspace section">
            {[
              ['Prompts', 'personal-prompt-templates'],
              ['Collections', 'collections'],
              [learning.drafts.length ? 'Recipes and drafts' : 'Recipes', 'learning-saves'],
              ['2026 activities', 'archive-saves'],
              ['Backup', 'backup'],
            ].map(([label, id]) => (
              <button
                key={id}
                onClick={() => {
                  const target = document.getElementById(id);
                  target?.focus({ preventScroll: true });
                  target?.scrollIntoView({ block: 'start' });
                }}
              >
                {label}
              </button>
            ))}
          </nav>
          <PersonalTemplates navigate={navigate} notify={notify} />
          <WorkspaceBoard progress={progress} navigate={navigate} />
        </>
      )}
      <div className="discovery-nav">
        <button
          className={`button ${mode === 'discover' ? 'primary' : 'secondary'}`}
          onClick={() => navigate({ track: null, day: null, view: 'discover' })}
        >
          Search everything
        </button>
        <button
          className={`button ${mode === 'toolkit' ? 'primary' : 'secondary'}`}
          onClick={() => navigate({ track: null, day: null, view: 'toolkit' })}
        >
          Quick templates
        </button>
        {mode !== 'saved' && (
          <button
            className="button secondary"
            onClick={() => navigate({ track: null, day: null, view: 'saved' })}
          >
            <Bookmark size={15} />
            Saved items
          </button>
        )}
      </div>
      {mode === 'toolkit' ? (
        <>
          <div className="template-groups">
            {journeys.map((group) => (
              <section className="match-links" key={group.query}>
                <h2>{group.title}</h2>
                {starts
                  .filter((item) => item.query === group.query)
                  .map((item) => (
                    <button key={item.id} onClick={() => openStart(item.id)}>
                      {item.title}
                      <ArrowRight size={16} />
                    </button>
                  ))}
              </section>
            ))}
          </div>
          <h2>Longer templates with full guidance</h2>
          <div className="toolkit-grid">
            {curated.map(({ task, activity: a }) => (
              <article className="toolkit-card" key={task.id}>
                <span className="eyebrow">
                  ALWAYS AVAILABLE · {a.work.quickMinutes} MIN{' '}
                  {a.work.quickMinutes >= 15 ? 'SETUP' : 'APPLICATION'}
                </span>
                <h2>{task.title}</h2>
                <p>{a.work.output}</p>
                <p className="small">
                  {a.work.app} · {a.work.level}
                </p>
                <button
                  className="button primary"
                  onClick={() => navigate({ track: null, day: null, view: 'toolkit', task: task.id })}
                >
                  Use this template
                  <ArrowRight size={16} />
                </button>
              </article>
            ))}
          </div>
        </>
      ) : (
        <>
          <div className="task-search">
            <label className="catalogue-search">
              <Search size={18} />
              <span className="sr-only">Search both tracks</span>
              <input
                type="search"
                aria-label="Search both tracks"
                placeholder="Try meeting minutes"
                value={filters.search}
                onChange={(e) => patch({ search: e.target.value })}
              />
            </label>
            <button
              className="button secondary"
              aria-expanded={showFilters}
              aria-controls="search-filters"
              onClick={() => setShowFilters(!showFilters)}
            >
              Filters
            </button>
          </div>
          {journey && (
            <section className="task-options">
              <h2>{journey.question}</h2>
              <div>
                {suggestions.map((item) => (
                  <button
                    key={item.id}
                    onClick={() => navigate({ track: null, day: null, view: 'toolkit', start: item.id })}
                  >
                    {item.title}
                    <ArrowRight size={18} />
                  </button>
                ))}
              </div>
              {journey.query === 'automation' && (
                <button
                  className="text-button"
                  onClick={() => navigate({ track: null, day: null, view: 'automation' })}
                >
                  Browse all automation recipes
                </button>
              )}
            </section>
          )}
          <div id="search-filters" className={showFilters ? 'filters-open' : 'filters-closed'}>
            <div className="catalogue-filters">
              <label>
                Track
                <select
                  aria-label="Track filter"
                  value={trackId}
                  onChange={(e) => {
                    setExpanded(false);
                    setTrackId(e.target.value);
                  }}
                >
                  <option value="">Both tracks</option>
                  {tracks.map((t) => (
                    <option value={t.id} key={t.id}>
                      {t.name}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                Department
                <select
                  aria-label="Department"
                  value={filters.department}
                  onChange={(e) => patch({ department: e.target.value })}
                >
                  <option value="">All departments</option>
                  {[...new Set(allActivities.flatMap((a) => a.departments))].sort().map((d) => (
                    <option key={d}>{d}</option>
                  ))}
                </select>
              </label>
              <label>
                Tool
                <select
                  aria-label="Tool"
                  value={filters.tool}
                  onChange={(e) => patch({ tool: e.target.value })}
                >
                  <option value="">All tools</option>
                  {[...new Set(allActivities.flatMap((a) => a.tools))].sort().map((t) => (
                    <option key={t}>{t}</option>
                  ))}
                </select>
              </label>
            </div>
            <TaskShortcuts
              selected={filters.task}
              onChoose={(task) => patch({ task: filters.task === task ? '' : task })}
            />
            <ExtraFilters filters={filters} onChange={patch} />
          </div>
          {!!quick.length && (
            <section className="match-links">
              <h2>Quick templates</h2>
              {quick.map((s) => (
                <button key={s.id} onClick={() => openStart(s.id)}>
                  {s.title}
                  <ArrowRight size={16} />
                </button>
              ))}
            </section>
          )}
          {hasClosest ? (
            <section className="match-links closest-matches">
              <h2>Closest matches</h2>
              <p role="status">
                {closest.corrected
                  ? `Showing results for “${closest.corrected}”.`
                  : `Nothing covers all of “${filters.search.trim()}”. These are the nearest.`}
              </p>
              {closest.starts.map((s) => (
                <button key={s.id} onClick={() => openStart(s.id)}>
                  {s.title}
                  <small>Quick template</small>
                </button>
              ))}
              {closest.workflows.map((w) => (
                <button
                  key={w.id}
                  onClick={() => navigate({ track: null, day: null, view: 'workflows', workflow: w.id })}
                >
                  {w.title}
                  <small>Workflow</small>
                </button>
              ))}
              {closest.activities.map((a) => (
                <button key={a.id} onClick={() => navigate({ track: a.track, day: a.day })}>
                  {a.title}
                  <small>{isUnlocked(a.day, now, review) ? 'Lesson' : `Opens December ${a.day}`}</small>
                </button>
              ))}
            </section>
          ) : (
            <>
              {showLessons && (
                <h2 id="archive-saves" tabIndex={-1}>
                  2026 activities and templates
                </h2>
              )}
              <div className="results-heading">
                <span role="status" className={showLessons ? undefined : 'sr-only'}>
                  {showLessons
                    ? `${list.length} ${list.length === 1 ? 'activity' : 'activities'} found`
                    : `${more} ${more === 1 ? 'result' : 'results'} found`}
                </span>
                {(showLessons || filtered) && (
                  <button
                    className="text-button"
                    onClick={() => {
                      setFilters(newFilters());
                      setTrackId('');
                      setExpanded(false);
                    }}
                  >
                    Clear filters
                  </button>
                )}
              </div>
              {list.length ? (
                <div className="catalogue-grid">
                  {visible.map((a) => {
                    const unlocked = isUnlocked(a.day, now, review);
                    const starter = curated.find((c) => c.activity.id === a.id);
                    return (
                      <article key={a.id} className="catalogue-card">
                        <span className="eyebrow">
                          {a.track === 'business' ? 'BUSINESS ACTIVITIES' : 'GUIDED LEARNING'} · DAY {a.day}
                        </span>
                        <h2>{a.title}</h2>
                        <p>{a.summary}</p>
                        <p className="small">
                          {a.minutes} min · {a.work.level} · {a.departments[0]}
                        </p>
                        <div className="catalogue-flags">
                          {progress[a.id]?.tried && <span>Tried</span>}
                          {progress[a.id]?.used && <span>Used in my work</span>}
                        </div>
                        <button
                          className="button secondary"
                          onClick={() => navigate({ track: a.track, day: a.day })}
                        >
                          {unlocked ? 'Open activity' : `Opens December ${a.day}`}
                          <ArrowRight size={15} />
                        </button>
                        {!unlocked && starter && (
                          <button
                            className="text-button"
                            onClick={() =>
                              navigate({ track: null, day: null, view: 'toolkit', task: starter.task.id })
                            }
                          >
                            Use the everyday template
                            <ArrowRight size={14} />
                          </button>
                        )}
                      </article>
                    );
                  })}
                </div>
              ) : more && !showLessons ? null : (
                <div className="empty-state">
                  <h2>{mode === 'saved' ? 'No saved 2026 activities match.' : 'No matching activities.'}</h2>
                  <p>
                    {mode === 'saved'
                      ? 'Save an unlocked activity or a quick template to keep it here.'
                      : 'Try another term, task, duration or experience level.'}
                  </p>
                </div>
              )}
            </>
          )}
          {mode === 'discover' && (list.length > 3 || complete.length > 3) && (
            <button
              className="button secondary show-results"
              aria-expanded={expanded}
              onClick={() => setExpanded(!expanded)}
            >
              {expanded ? 'Show fewer results' : 'Show all results'}
            </button>
          )}
          {!!complete.length && (
            <section className="discovery-workflows">
              <h2>Complete workflows</h2>
              <WorkflowCards items={expanded ? complete : complete.slice(0, 3)} navigate={navigate} />
              <button
                className="button secondary"
                onClick={() => navigate({ track: null, day: null, view: 'workflows' })}
              >
                Browse all complete workflows
              </button>
            </section>
          )}
          {!!discoveries.length && (
            <section className="match-links">
              <h2>2027 discoveries</h2>
              {discoveries
                .slice()
                .sort((a, b) => a.day - b.day)
                .map((a) => (
                  <button
                    key={a.id}
                    onClick={() => navigate({ view: 'advent', door: a.day, track: null, day: null })}
                  >
                    {a.title}
                    <small>
                      {adventAvailable(a.day, now, review)
                        ? a.minutes + ' min'
                        : 'Opens ' + a.day + ' Dec 2027'}
                    </small>
                  </button>
                ))}
            </section>
          )}
          {!!recipes.length && (
            <section className="match-links">
              <h2>Automation recipes</h2>
              {recipes.map((a) => (
                <button
                  key={a.id}
                  onClick={() => navigate({ view: 'automation', recipe: a.id, track: null, day: null })}
                >
                  {a.title}
                  <small>{a.kind}</small>
                </button>
              ))}
            </section>
          )}
        </>
      )}
      <section className="backup-panel" tabIndex={-1} id="backup">
        <div>
          <h2>Keep your personal toolkit.</h2>
          <p>
            Export both editions’ progress, saved prompts, workflow history, pins, collections, recipes and
            local drafts. Import merges your backup with existing saves.
          </p>
          <p className="small">Browser-local progress does not sync automatically between devices.</p>
        </div>
        <div className="backup-actions">
          <button
            className="button secondary"
            onClick={() => {
              try {
                saveBlob(
                  new Blob(
                    [
                      workspaceBackup(
                        progress,
                        readTemplates(localStorage),
                        readWorkspace(localStorage),
                        readLearning(localStorage),
                        readCampaign(localStorage),
                      ),
                    ],
                    { type: 'application/json' },
                  ),
                  'smarter-work-workspace-backup.json',
                );
                setBackupMessage('Backup download started.');
              } catch (error) {
                setBackupMessage(
                  'Backup was not created. ' + (error instanceof Error ? error.message : 'Try again.'),
                );
              }
            }}
          >
            <Download size={16} />
            Export toolkit backup
          </button>
          <button className="button secondary" onClick={() => input.current?.click()}>
            <Upload size={16} />
            Import toolkit backup
          </button>
          <input
            className="sr-only"
            ref={input}
            type="file"
            accept=".json,application/json"
            aria-label="Choose toolkit backup"
            onChange={(e) => importFile(e.target.files?.[0])}
          />
        </div>
        <p className="backup-message" role="status">
          {backupMessage}
        </p>
      </section>
    </section>
  );
}
