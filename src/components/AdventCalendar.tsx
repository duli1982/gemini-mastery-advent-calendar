import { useEffect, useRef, useState } from 'react';
import { Gift, LockKeyhole, Bookmark } from 'lucide-react';
import {
  advent2027,
  adventPracticePrompt,
  adventJobAid,
  adventReferences,
  adventChecked,
  type AdventDiscovery,
} from '../content/advent2027';
import {
  adventAvailable,
  adventBooksAvailable,
  adventSeason,
  adventSummary,
  adventReminderKey,
} from '../lib/advent';
import { useAdvent } from '../lib/useAdvent';
import type { Route } from '../lib/core';
import { saveBlob } from '../lib/download';
import PromptBuilder from './PromptBuilder';
import CopyText from './CopyText';
let visitSnoozed = false;
const localDay = (d: Date) => `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
import { useListState, returnToList } from '../lib/navigation';
export default function AdventCalendar({ route, navigate }: { route: Route; navigate: (r: Route) => void }) {
  const review = __REVIEW__;
  const { progress, error, ready, update } = useAdvent();
  const [now, setNow] = useState(() => new Date()),
    [search, setSearch] = useListState('search', ''),
    [only, setOnly] = useListState('only', 'all');
  const [mode, setMode] = useState<'practice' | 'work'>('practice');
  const [message, setMessage] = useState(''),
    [manual, setManual] = useState(''),
    [exporting, setExporting] = useState(false),
    [dismissed, setDismissed] = useState(''),
    [snoozed, setSnoozed] = useState(visitSnoozed);
  const previousCount = useRef<number | null>(null);
  const a = advent2027.find((x) => x.day === route.door),
    summary = adventSummary(progress, now, review);
  const unlocked = a ? adventAvailable(a.day, now, review) : false;
  const festive = review || adventSeason(now);
  useEffect(() => {
    const refresh = () => setNow(new Date());
    const prefs = () => {
      try {
        setDismissed(localStorage.getItem(adventReminderKey) || '');
      } catch {
        setMessage('Reminder preferences are available only for this visit.');
      }
    };
    prefs();
    const interval = setInterval(refresh, 1000);
    window.addEventListener('focus', refresh);
    document.addEventListener('visibilitychange', refresh);
    window.addEventListener('storage', prefs);
    return () => {
      clearInterval(interval);
      window.removeEventListener('focus', refresh);
      document.removeEventListener('visibilitychange', refresh);
      window.removeEventListener('storage', prefs);
    };
  }, []);
  useEffect(() => {
    if (a && ready && unlocked && !progress[a.id]?.opened) update(a.id, a.day, { opened: true }, review);
  }, [a?.id, ready, unlocked, update]);
  useEffect(() => {
    setMode('practice');
    setMessage('');
    setManual('');
  }, [a?.id]);
  useEffect(() => {
    const old = previousCount.current;
    previousCount.current = summary.available.length;
    if (
      !review &&
      old !== null &&
      summary.available.length > old &&
      !snoozed &&
      dismissed !== localDay(now) &&
      summary.today
    )
      setMessage(`Day ${summary.today} is now available.`);
  }, [summary.available.length, review, snoozed, dismissed]);
  const open = (day?: number) =>
    navigate({ track: null, day: null, view: 'advent', ...(day ? { door: day } : {}) });
  const hide = (kind: 'day' | 'visit') => {
    if (kind === 'visit') {
      visitSnoozed = true;
      setSnoozed(true);
    } else {
      setDismissed(localDay(now));
      try {
        localStorage.setItem(adventReminderKey, localDay(now));
      } catch {
        setMessage('Hidden for today in this visit. Browser storage could not save the preference.');
      }
    }
  };
  const restore = () => {
    visitSnoozed = false;
    setSnoozed(false);
    setDismissed('');
    try {
      localStorage.removeItem(adventReminderKey);
    } catch {
      setMessage('Reminders restored for this visit.');
    }
  };
  const books = async (kind: 'practice' | 'work') => {
    if (!adventBooksAvailable(new Date(), review) || exporting) return;
    setExporting(true);
    try {
      const { downloadAdventWorkbook } = await import('../lib/adventWorkbook');
      downloadAdventWorkbook(kind);
      setMessage('2027 workbook download started.');
    } catch {
      setMessage('The workbook could not be generated. Try again; your progress is still here.');
    } finally {
      setExporting(false);
    }
  };
  const tried = advent2027.filter((d) => progress[d.id]?.tried).length;
  const visible = advent2027.filter(
    (d) =>
      [d.title, d.summary, ...d.tools, ...d.departments]
        .join(' ')
        .toLowerCase()
        .includes(search.toLowerCase().trim()) &&
      (only !== 'saved' || progress[d.id]?.saved) &&
      (only !== 'unopened' || (adventAvailable(d.day, now, review) && !progress[d.id]?.opened)),
  );
  return (
    <section className={`container phase2-page advent-page ${festive ? 'festive' : 'year-round'}`}>
      <div className="advent-heading">
        <p className="eyebrow">FROM THE PEOPLE, TO THE PEOPLE. · 2027 EDITION</p>
        <h1>{a ? a.title : '24 days of discovery.'}</h1>
        <p className="page-intro">
          {a
            ? a.summary
            : 'Build a useful AI toolkit, one checked result at a time. Practice with fictional inputs, apply the method and keep what helps.'}
        </p>
        {review && (
          <div className="advent-review" role="note">
            Local review · all 24 new discoveries and both 2027 books are open. The date-based build follows
            December 2027.
          </div>
        )}
        {!review && (
          <p className="advent-date-note">
            Day N opens at local midnight on December N, 2027. Open doors stay available in later years.
          </p>
        )}
      </div>
      {a ? (
        <>
          <button
            className="button secondary"
            onClick={() => returnToList({ track: null, day: null, view: 'advent' }, navigate)}
          >
            ← All 2027 discoveries
          </button>
          <p className="advent-day-label">
            DAY {String(a.day).padStart(2, '0')} · {a.minutes} MIN · {a.tools.join(' + ')}
          </p>
          {!unlocked ? (
            <section className="workflow-step locked-discovery">
              <LockKeyhole aria-hidden="true" />
              <h2>
                This discovery opens on{' '}
                {new Date(2027, 11, a.day).toLocaleDateString('en-GB', {
                  day: 'numeric',
                  month: 'long',
                  year: 'numeric',
                })}
              </h2>
              <p>
                Opening uses your local timezone. The 2026 library and year-round workflows remain available.
              </p>
              <button
                className="button secondary"
                onClick={() => navigate({ track: null, day: null, view: 'workflows' })}
              >
                Find a year-round workflow
              </button>{' '}
              <button
                className="button primary"
                onClick={() => navigate({ track: null, day: null, view: 'toolkit' })}
              >
                Try an available template
              </button>
            </section>
          ) : (
            <>
              <div className="detail-actions">
                <button
                  className="button primary"
                  aria-pressed={!!progress[a.id]?.saved}
                  onClick={() => update(a.id, a.day, { saved: !progress[a.id]?.saved }, review)}
                >
                  {progress[a.id]?.saved ? '2027 discovery saved' : 'Save 2027 discovery'}
                </button>
                <button
                  className="button secondary"
                  aria-pressed={!!progress[a.id]?.tried}
                  onClick={() => update(a.id, a.day, { tried: !progress[a.id]?.tried }, review)}
                >
                  {progress[a.id]?.tried ? '2027 activity tried' : 'Mark 2027 activity as tried'}
                </button>
                <button
                  className="button secondary"
                  aria-pressed={!!progress[a.id]?.used}
                  onClick={() => update(a.id, a.day, { used: !progress[a.id]?.used }, review)}
                >
                  {progress[a.id]?.used ? 'Used in my work' : 'Mark 2027 discovery as used'}
                </button>
                <CopyText text={window.location.href} label="Copy 2027 activity link" />
              </div>
              <div className="path-choice" role="group" aria-label="2027 activity mode">
                <button aria-pressed={mode === 'practice'} onClick={() => setMode('practice')}>
                  Practice with an example
                </button>
                <button aria-pressed={mode === 'work'} onClick={() => setMode('work')}>
                  Use this for my work
                </button>
              </div>
              <section className="workflow-step">
                <h2>Have ready</h2>
                <ul>
                  {a.inputs.map((x) => (
                    <li key={x}>{x}</li>
                  ))}
                </ul>
                <p>For {a.departments.join(' · ')}. Use permitted sources and approved tools.</p>
                <h2>Try it step by step</h2>
                <ol>
                  {a.steps.map((x) => (
                    <li key={x}>{x}</li>
                  ))}
                </ol>
                <h2>{mode === 'practice' ? 'Your practice prompt' : 'Your workplace prompt'}</h2>
                <pre>{mode === 'practice' ? a.prompt : a.workPrompt}</pre>
                <CopyText
                  text={mode === 'practice' ? adventPracticePrompt(a) : a.workPrompt}
                  label={
                    mode === 'practice' ? 'Copy prompt and fictional inputs' : 'Copy 2027 workplace prompt'
                  }
                />
                {mode === 'practice' ? (
                  <>
                    <h2>Fictional practice inputs</h2>
                    <p>This is training material, not company policy or a record of actual work.</p>
                    <pre>{a.sample}</pre>
                    <details>
                      <summary>Reveal the 2027 worked explanation</summary>
                      <p>{a.answer}</p>
                    </details>
                  </>
                ) : (
                  <>
                    <PromptBuilder
                      key={a.id}
                      activity={a}
                      base={a.workPrompt}
                      checks={a.checks}
                      notify={setMessage}
                      copy={async (text) => {
                        try {
                          await navigator.clipboard.writeText(text);
                          setMessage('Customised 2027 prompt copied.');
                        } catch {
                          setManual(text);
                          setMessage('Clipboard is unavailable. Copy from the field below.');
                        }
                      }}
                    />
                    {manual && (
                      <label className="copy-control">
                        Copy customised 2027 prompt manually
                        <textarea readOnly rows={8} value={manual} onFocus={(e) => e.target.select()} />
                      </label>
                    )}
                    <h2>Reusable output template</h2>
                    <pre>{a.template}</pre>
                    <CopyText text={a.template} label="Copy 2027 output template" />
                    <button
                      className="button secondary"
                      onClick={() => {
                        try {
                          saveBlob(
                            new Blob([adventJobAid(a)], { type: 'text/plain;charset=utf-8' }),
                            `smarter-work-${a.id}-job-aid.txt`,
                          );
                          setMessage('2027 job aid download started.');
                        } catch {
                          setMessage('Download failed. Copy the work prompt instead.');
                        }
                      }}
                    >
                      Download 2027 job aid
                    </button>
                  </>
                )}
              </section>
              <section className="workflow-step">
                <h2>Check before you use it</h2>
                <ul>
                  {a.checks.map((x) => (
                    <li key={x}>{x}</li>
                  ))}
                </ul>
                <h2>A method to keep</h2>
                <p>{a.takeaway}</p>
                <h3>Optional extension</h3>
                <p>{a.advanced}</p>
                <h3>If a feature is unavailable</h3>
                <p>{a.fallback}</p>
                <h3>Official references</h3>
                {a.refs.map((k) => (
                  <p key={k}>
                    <a href={adventReferences[k].url} target="_blank" rel="noreferrer">
                      {adventReferences[k].title} ↗
                    </a>
                  </p>
                ))}
                <p className="small">
                  Documentation checked {adventChecked}. Company tenant execution is unverified. Check feature
                  access before live use.
                </p>
              </section>
              <div className="detail-actions">
                <button className="button secondary" disabled={a.day === 1} onClick={() => open(a.day - 1)}>
                  Previous 2027 discovery
                </button>
                <button className="button secondary" disabled={a.day === 24} onClick={() => open(a.day + 1)}>
                  Next 2027 discovery
                </button>
              </div>
            </>
          )}
        </>
      ) : (
        <>
          <div className="advent-progress">
            <span>{tried} / 24 tried</span>
            <div
              role="progressbar"
              aria-label="2027 discoveries tried"
              aria-valuemin={0}
              aria-valuemax={24}
              aria-valuenow={tried}
            >
              <span style={{ width: `${(tried / 24) * 100}%` }} />
            </div>
            <span>{summary.available.length} available</span>
          </div>
          {!review && ready && summary.available.length > 0 && (
            <>
              {!snoozed && dismissed !== localDay(now) ? (
                <aside className="advent-reminder" aria-label="2027 calendar reminders">
                  <h2>
                    {summary.today
                      ? `2027 day ${summary.today} is ready.`
                      : 'Continue your 2027 discoveries.'}
                  </h2>
                  <p>{summary.unopened.length} available discoveries have not been opened.</p>
                  <div className="detail-actions">
                    {summary.today && (
                      <button className="button primary" onClick={() => open(summary.today!)}>
                        Open today’s 2027 door
                      </button>
                    )}
                    <button
                      className="button secondary"
                      onClick={() => {
                        setSearch('');
                        setOnly('unopened');
                      }}
                    >
                      Explore unopened 2027 discoveries
                    </button>
                    <button className="text-button" onClick={() => hide('day')}>
                      Dismiss 2027 reminders for today
                    </button>
                    <button className="text-button" onClick={() => hide('visit')}>
                      Remind me next visit in 2027 calendar
                    </button>
                  </div>
                </aside>
              ) : (
                <button className="button secondary" onClick={restore}>
                  Show 2027 calendar reminders
                </button>
              )}
            </>
          )}
          <div className="advent-filters">
            <label>
              Search 2027 discoveries
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Try data or training"
              />
            </label>
            <label>
              Show 2027 discoveries
              <select
                aria-label="Show 2027 discoveries"
                value={only}
                onChange={(e) => setOnly(e.target.value)}
              >
                <option value="all">All discoveries</option>
                <option value="unopened">Available and unopened</option>
                <option value="saved">Saved discoveries</option>
              </select>
            </label>
          </div>
          <p role="status">{visible.length} discoveries shown</p>
          <div className="advent-grid">
            {visible.map((d) => {
              const available = adventAvailable(d.day, now, review);
              return (
                <article className={`advent-card ${available ? 'available' : 'locked'}`} key={d.id}>
                  <button
                    className="advent-card-open"
                    aria-label={`${available ? 'Open' : 'Preview locked'} 2027 day ${d.day}: ${d.title}`}
                    onClick={() => open(d.day)}
                  >
                    <span className="advent-card-top">
                      <strong>{String(d.day).padStart(2, '0')}</strong>
                      <span>
                        {progress[d.id]?.tried
                          ? 'Tried'
                          : available
                            ? 'Ready to explore'
                            : `Opens Dec ${d.day}`}
                      </span>
                    </span>
                    <span className="advent-present" aria-hidden="true">
                      <Gift size={37} strokeWidth={1.35} />
                    </span>
                    <span className="eyebrow">{d.tools.slice(0, 2).join(' + ')}</span>
                    <h2>{d.title}</h2>
                    <p>{d.summary}</p>
                    <span className="small">
                      {d.minutes} min · {d.departments[0]}
                    </span>
                  </button>
                  {available && (
                    <button
                      className="advent-card-save"
                      aria-label={`${progress[d.id]?.saved ? 'Unsave' : 'Save'} 2027 day ${d.day}`}
                      aria-pressed={!!progress[d.id]?.saved}
                      onClick={() => update(d.id, d.day, { saved: !progress[d.id]?.saved }, review)}
                    >
                      <Bookmark
                        aria-hidden="true"
                        size={17}
                        fill={progress[d.id]?.saved ? 'currentColor' : 'none'}
                      />
                    </button>
                  )}
                </article>
              );
            })}
          </div>
          {!visible.length && (
            <div className="workflow-step">
              <h2>No matching 2027 discoveries</h2>
              <button
                className="button secondary"
                onClick={() => {
                  setSearch('');
                  setOnly('all');
                }}
              >
                Show all 2027 discoveries
              </button>
            </div>
          )}
          <section className="workflow-step">
            <h2>Your 2027 companion books</h2>
            <p>
              The Practice Workbook includes exercises and separate worked explanations. The Workplace Guide
              includes reusable prompts and output templates. Both cover these same 24 discoveries.
            </p>
            <div className="detail-actions">
              <button
                className="button primary"
                disabled={exporting || !adventBooksAvailable(now, review)}
                onClick={() => books('practice')}
              >
                {exporting ? 'Preparing 2027 book…' : 'Download 2027 practice workbook'}
              </button>
              <button
                className="button secondary"
                disabled={exporting || !adventBooksAvailable(now, review)}
                onClick={() => books('work')}
              >
                Download 2027 workplace guide
              </button>
            </div>
            {!adventBooksAvailable(now, review) && (
              <p>Full books open on 24 December 2027 in your local timezone.</p>
            )}
          </section>
          <div className="library-links">
            <button className="button secondary" onClick={() => navigate({ track: 'business', day: null })}>
              2026 Business Activities
            </button>
            <button className="button secondary" onClick={() => navigate({ track: 'guided', day: null })}>
              2026 Guided Learning
            </button>
          </div>
        </>
      )}
      {error && (
        <p className="workspace-error" role="status">
          {error}
        </p>
      )}
      {message && (
        <p className="advent-feedback" role="status">
          {message}
        </p>
      )}
    </section>
  );
}
