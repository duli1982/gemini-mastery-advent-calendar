import { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { homeTemplates, readTemplates, type SavedTemplate } from '../lib/templates';
import type { Route } from '../lib/core';
import CopyText from './CopyText';
import FillBlanks, { type BlankValues } from './FillBlanks';
import { fillBlanks } from '../lib/blanks';

function HomePrompt({ item }: { item: SavedTemplate }) {
  const [values, setValues] = useState<BlankValues>({});
  return (
    <article>
      <h3>{item.name}</h3>
      <CopyText text={fillBlanks(item.prompt, values)} label="Copy prompt" name={item.name} />
      <FillBlanks folded prompt={item.prompt} values={values} onChange={setValues} />
    </article>
  );
}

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
          <HomePrompt key={item.id} item={item} />
        ))}
      </div>
    </section>
  );
}
