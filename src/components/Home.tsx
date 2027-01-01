import DeskArt from './DeskArt';
import HomePrompts from './HomePrompts';
import { adventPromoted } from '../lib/advent';
import {
  Mail,
  ChartColumn,
  CalendarCheck,
  FileText,
  Scale,
  Presentation,
  BookOpenCheck,
  Workflow,
  Video,
  CalendarDays,
} from 'lucide-react';
const icons = [
  Mail,
  ChartColumn,
  CalendarCheck,
  FileText,
  Scale,
  Presentation,
  BookOpenCheck,
  Workflow,
  Video,
];
import { WorkflowCards } from './WorkflowCards';
import { workflows } from '../content/workflows';
import { platformYear } from '../lib/editions';
import { useState } from 'react';
import { ArrowRight, Search, BookOpen, BriefcaseBusiness, ArrowUpRight } from 'lucide-react';
import { tracks, allActivities } from '../content';
import type { Progress } from '../types';
import type { Route } from '../lib/core';
import { taskName } from '../lib/navigation';
import { journeys } from '../content/starts';
export default function Home({
  navigate,
  progress,
  resume,
  learn = false,
}: {
  navigate: (r: Route) => void;
  progress: Progress;
  resume: Route | null;
  learn?: boolean;
}) {
  const [query, setQuery] = useState('');
  const saved = allActivities.filter((a) => progress[a.id]?.saved).slice(0, 3);
  const search = (q: string) => navigate({ track: null, day: null, view: 'discover', q });
  return (
    <div className="platform-home">
      {!learn && (
        <>
          <div className="task-band">
            <section className="task-hero container">
              <div>
                <div className="hero-kicker">AI AT WORK · {platformYear}</div>
                <h1>
                  What do you need to <em>get done today?</em>
                </h1>
                <p>Find a workflow, adapt a prompt and check the result in your approved Google tools.</p>
                <form
                  className="home-search"
                  onSubmit={(e) => {
                    e.preventDefault();
                    search(query.trim());
                  }}
                >
                  <Search size={21} />
                  <input
                    aria-label="What do you need to get done?"
                    maxLength={200}
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Try invoice review"
                  />
                  <button className="button primary" type="submit">
                    Find help <ArrowRight size={17} />
                  </button>
                </form>
              </div>
              <DeskArt />
            </section>
          </div>
          <HomePrompts navigate={navigate} />
          <section className="container quick-start">
            <div className="quick-title">
              <h2>Start with a task</h2>
              <button
                className="text-button"
                onClick={() => navigate({ track: null, day: null, view: 'toolkit' })}
              >
                All quick templates <ArrowRight size={16} />
              </button>
            </div>
            <div className="home-shortcuts">
              {journeys.map(({ title, query: q }, i) => {
                const Icon = icons[i];
                return (
                  <button key={title} onClick={() => search(q)}>
                    <Icon size={20} />
                    {title}
                    <ArrowUpRight size={16} />
                  </button>
                );
              })}
            </div>
            {adventPromoted(new Date(), __REVIEW__) && (
              <div className="quick-title calendar-link">
                <span>
                  <CalendarDays size={21} />
                  24 new discoveries for December
                </span>
                <button
                  className="text-button"
                  onClick={() => navigate({ track: null, day: null, view: 'advent' })}
                >
                  Advent Calendar 2027 <ArrowRight size={16} />
                </button>
              </div>
            )}
          </section>
        </>
      )}
      {!learn && (
        <section className="container home-workspace">
          <div className="workspace-intro">
            <p className="eyebrow">PICK UP WHERE YOU LEFT OFF</p>
            <h2>My Workspace</h2>
            <p>Saves stay in this browser. Export a backup to move them to another device.</p>
            <button
              className="text-button"
              onClick={() => navigate({ track: null, day: null, view: 'saved' })}
            >
              Open My Workspace <ArrowRight size={16} />
            </button>
          </div>
          <div className="next-card">
            <span className="eyebrow">{resume ? 'CONTINUE WORKING' : 'START SMALL'}</span>
            <h3>{resume ? 'Continue your last task' : 'Everyday templates'}</h3>
            <p>
              {resume
                ? taskName(resume)
                : 'Use an everyday template to prepare a meeting, reply to an email or check your data.'}
            </p>
            <button
              className="button primary"
              onClick={() => navigate(resume || { track: null, day: null, view: 'toolkit' })}
            >
              {resume ? 'Continue where I stopped' : 'Browse everyday templates'}
              <ArrowRight size={16} />
            </button>
          </div>
          <div className="next-card">
            <span className="eyebrow">SAVED FOR NEXT TIME</span>
            <h3>Saved 2026 activities</h3>
            {saved.length ? (
              saved.map((a) => (
                <button
                  className="saved-link"
                  key={a.id}
                  onClick={() => navigate({ track: a.track, day: a.day })}
                >
                  {a.title}
                  <ArrowUpRight size={16} />
                </button>
              ))
            ) : (
              <p>
                Bookmark a Business or Guided activity to see it here. Find all other saves in My Workspace.
              </p>
            )}
            <button
              className="text-button"
              onClick={() => navigate({ track: null, day: null, view: 'saved' })}
            >
              View saved activities <ArrowRight size={16} />
            </button>
          </div>
        </section>
      )}
      {!learn && (
        <section className="container home-workflows">
          <div className="section-heading">
            <div>
              <p className="eyebrow">CONNECTED BUSINESS WORK</p>
              <h2>Featured workflows</h2>
            </div>
            <button
              className="button secondary"
              onClick={() => navigate({ track: null, day: null, view: 'workflows' })}
            >
              All workflows and department hubs
            </button>
          </div>
          <WorkflowCards
            items={workflows.filter((w) =>
              ['weekly-report', 'invoice-review', 'meeting-system'].includes(w.id),
            )}
            navigate={navigate}
          />
          <div className="quality-home">
            <div>
              <h3>Before You Send</h3>
              <p>Check facts, figures, sources and commitments before using an AI draft.</p>
            </div>
            <button
              className="button primary"
              onClick={() => navigate({ track: null, day: null, view: 'quality' })}
            >
              Choose a review prompt
            </button>
          </div>
        </section>
      )}
      {!learn && (
        <section className="container continuous-learning">
          <div>
            <p className="eyebrow">LEARN · PRACTISE</p>
            <h2>Learn and practise</h2>
            <p>Explore a monthly learning theme or try an automation recipe with fictional inputs.</p>
          </div>
          <div className="library-links">
            <button
              className="button primary"
              onClick={() => navigate({ track: null, day: null, view: 'learn' })}
            >
              Learning Academy
            </button>
            <button
              className="button secondary"
              onClick={() => navigate({ track: null, day: null, view: 'automation' })}
            >
              Automation Hub
            </button>
          </div>
        </section>
      )}
      <section id="journeys" className="container learning-section">
        <div className="section-heading">
          <div>
            <p className="eyebrow">{learn ? 'YOUR LEARNING LIBRARY' : 'GROW YOUR CONFIDENCE'}</p>
            <h1 hidden={!learn}>Learn by doing.</h1>
            {!learn && <h2>Explore the 2026 library</h2>}
          </div>
          <p>
            48 activities from the 2026 collection.
            <br />
            Learn at your pace. Apply it when you need it.
          </p>
        </div>
        <div className="track-cards">
          {tracks.map((t) => (
            <article className={`track-card ${t.color}`} key={t.id}>
              <span className="track-icon">
                {t.id === 'guided' ? <BookOpen size={24} /> : <BriefcaseBusiness size={24} />}
              </span>
              <h3>{t.name}</h3>
              <p>{t.description}</p>
              <div className="track-details">
                <span>24 activities</span>
                <span>10–25 min each</span>
              </div>
              <button className="track-enter" onClick={() => navigate({ track: t.id, day: null })}>
                Explore {t.id === 'guided' ? 'the learning journey' : 'business activities'}
                <ArrowRight size={18} />
              </button>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
