import { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { homeTemplates, readTemplates } from '../lib/templates';
import type { Route } from '../lib/core';
import CopyText from './CopyText';
import FillBlanks from './FillBlanks';

/** Saved prompts on Home. Favourites come first; without any, the latest three are shown. */
export default function HomePrompts({ navigate }: { navigate: (route: Route) => void }) {
  const [items] = useState(() => {
    try {
      return homeTemplates(readTemplates(localStorage));
    } catch {
      return [];
    }
  });
  if (!items.length) return null;
  return (
    <section className="container home-prompts">
      <div className="quick-title">
        <h2>My prompts</h2>
        <button className="text-button" onClick={() => navigate({ track: null, day: null, view: 'saved' })}>
          Manage my prompts <ArrowRight size={16} />
        </button>
      </div>
      <div className="home-prompt-list">
        {items.map((item) => (
          <article key={item.id}>
            <h3>{item.name}</h3>
            <CopyText text={item.prompt} label="Copy prompt" name={item.name} />
            <FillBlanks prompt={item.prompt} name={item.name} />
          </article>
        ))}
      </div>
    </section>
  );
}
