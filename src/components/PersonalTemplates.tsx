import { useEffect, useState } from 'react';
import {
  damagedTemplates,
  maxTemplates,
  ownPromptId,
  readTemplates,
  removeDamagedTemplates,
  templateFor,
  defaultOptions,
  workflowFromTemplate,
  writeTemplates,
  type SavedTemplate,
} from '../lib/templates';
import type { Route } from '../lib/core';
import FillBlanks, { type BlankValues } from './FillBlanks';
import { fillBlanks } from '../lib/blanks';

interface Editor {
  id: string;
  name: string;
  prompt: string;
}

function sourceRoute(item: SavedTemplate): Route | null {
  if (item.activityId === ownPromptId) return null;
  const workflow = workflowFromTemplate(item.activityId);
  if (workflow) return { track: null, day: null, view: 'workflows', workflow };
  if (item.start) return { track: null, day: null, view: 'toolkit', start: item.start };
  const day = Number(item.activityId.slice(-2));
  if (item.activityId.startsWith('advent-2027-'))
    return { track: null, day: null, view: 'advent', door: day };
  return { track: item.activityId.startsWith('business') ? 'business' : 'guided', day };
}

export default function PersonalTemplates({
  navigate,
  notify,
}: {
  navigate: (r: Route) => void;
  notify: (s: string) => void;
}) {
  const [items, setItems] = useState<SavedTemplate[]>([]);
  const [damaged, setDamaged] = useState(0);
  const [warning, setWarning] = useState('');
  const [manual, setManual] = useState('');
  const [typed, setTyped] = useState<Record<string, BlankValues>>({});
  const [editor, setEditor] = useState<Editor | null>(null);
  const [removed, setRemoved] = useState<SavedTemplate | null>(null);

  useEffect(() => {
    const refresh = () => {
      try {
        setItems(readTemplates(localStorage));
        setDamaged(damagedTemplates(localStorage).length);
        setWarning('');
      } catch {
        setWarning('Saved templates could not be read. Browser storage may be unavailable.');
      }
    };
    refresh();
    window.addEventListener('storage', refresh);
    window.addEventListener('workspace-updated', refresh);
    return () => {
      window.removeEventListener('storage', refresh);
      window.removeEventListener('workspace-updated', refresh);
    };
  }, []);

  /** Change the latest stored list, so edits made in another tab are kept. */
  const update = (change: (current: SavedTemplate[]) => SavedTemplate[], message: string) => {
    try {
      writeTemplates(localStorage, change(readTemplates(localStorage)));
      window.dispatchEvent(new Event('workspace-updated'));
      notify(message);
      return true;
    } catch (error) {
      notify(error instanceof Error ? error.message : 'Your prompts could not be saved in this browser.');
      return false;
    }
  };

  const save = (event: React.FormEvent) => {
    event.preventDefault();
    const name = editor!.name.trim(),
      prompt = editor!.prompt.trim();
    if (!name || !prompt) {
      notify('Add a name and a prompt before saving.');
      return;
    }
    const saved = update((current) => {
      const existing = current.find((item) => item.id === editor!.id);
      if (existing)
        return current.map((item) =>
          item === existing ? { ...item, name, prompt, updatedAt: new Date().toISOString() } : item,
        );
      if (current.length >= maxTemplates)
        throw Error(`Your workspace holds ${maxTemplates} prompts. Remove one before saving another.`);
      return [...current, templateFor({ id: ownPromptId, title: name }, defaultOptions, prompt, name)];
    }, 'Prompt saved.');
    if (saved) setEditor(null);
  };

  const copy = async (item: SavedTemplate) => {
    const prompt = fillBlanks(item.prompt, typed[item.id] || {});
    try {
      await navigator.clipboard.writeText(prompt);
      notify('Saved prompt copied.');
    } catch {
      setManual(prompt);
      notify('Clipboard is unavailable. Copy from the field below.');
    }
  };

  const form = editor && (
    <form className="prompt-editor" onSubmit={save}>
      <h3>{editor.id ? 'Edit prompt' : 'Write your own prompt'}</h3>
      <label>
        Prompt name
        <input
          autoFocus
          maxLength={150}
          required
          value={editor.name}
          onChange={(e) => setEditor({ ...editor, name: e.target.value })}
        />
      </label>
      <label>
        Prompt text
        <textarea
          rows={10}
          maxLength={20000}
          required
          value={editor.prompt}
          onChange={(e) => setEditor({ ...editor, prompt: e.target.value })}
        />
      </label>
      <p className="small">
        Keep business records and personal details out. Add them in your approved Google tool.
      </p>
      <div className="work-actions">
        <button className="button primary" type="submit">
          Save prompt
        </button>
        <button className="button secondary" type="button" onClick={() => setEditor(null)}>
          Cancel
        </button>
      </div>
    </form>
  );

  const isEmpty = !items.length && !warning && !damaged && !editor && !removed;
  const sorted = items
    .slice()
    .sort((a, b) => Number(!!b.favourite) - Number(!!a.favourite) || b.updatedAt.localeCompare(a.updatedAt));

  return (
    <section
      id="personal-prompt-templates"
      tabIndex={-1}
      className={'personal-templates ' + (isEmpty ? 'empty-saves' : '')}
    >
      <p className="eyebrow">YOURS TO REUSE</p>
      <h2>My prompt templates</h2>
      <p>Saved in this browser. Favourites appear on Home. Your workspace backup includes them all.</p>
      {!editor && (
        <button className="button secondary" onClick={() => setEditor({ id: '', name: '', prompt: '' })}>
          Write your own prompt
        </button>
      )}
      {warning && <p role="status">{warning}</p>}
      {damaged > 0 && (
        <div className="workspace-error" role="status">
          <p>
            {damaged === 1
              ? 'One saved prompt is damaged and cannot be shown.'
              : `${damaged} saved prompts are damaged and cannot be shown.`}{' '}
            Your other prompts are safe.
          </p>
          <button
            className="button secondary"
            onClick={() => {
              try {
                removeDamagedTemplates(localStorage);
                window.dispatchEvent(new Event('workspace-updated'));
                notify('Damaged prompts removed.');
              } catch {
                notify('Damaged prompts could not be removed.');
              }
            }}
          >
            Remove damaged
          </button>
        </div>
      )}
      {!items.length && !editor && (
        <p>Open a template or workflow and choose Customise this prompt, or write your own.</p>
      )}
      {editor && !editor.id && form}
      <div className="catalogue-grid">
        {sorted.map((item) => {
          const source = sourceRoute(item);
          return (
            <article className="catalogue-card" key={item.id}>
              {editor?.id === item.id ? (
                form
              ) : (
                <>
                  <h3>{item.name}</h3>
                  <details>
                    <summary>View saved prompt</summary>
                    <pre tabIndex={0}>{item.prompt}</pre>
                  </details>
                  <FillBlanks
                    folded
                    prompt={item.prompt}
                    values={typed[item.id] || {}}
                    onChange={(values) => setTyped({ ...typed, [item.id]: values })}
                  />
                  <div className="work-actions">
                    <button className="button primary" onClick={() => copy(item)}>
                      Copy saved prompt
                    </button>
                    <button
                      className="button secondary"
                      aria-label={'Edit ' + item.name}
                      onClick={() => setEditor({ id: item.id, name: item.name, prompt: item.prompt })}
                    >
                      Edit
                    </button>
                    <button
                      className="button secondary"
                      aria-pressed={!!item.favourite}
                      aria-label={'Favourite ' + item.name}
                      onClick={() =>
                        update(
                          (current) =>
                            current.map((other) =>
                              other.id === item.id ? { ...other, favourite: !other.favourite } : other,
                            ),
                          item.favourite ? 'Removed from favourites.' : 'Added to favourites on Home.',
                        )
                      }
                    >
                      {item.favourite ? '★ Favourite' : '☆ Favourite'}
                    </button>
                    {source && (
                      <button className="text-button" onClick={() => navigate(source)}>
                        Open source activity
                      </button>
                    )}
                    <button
                      className="text-button"
                      aria-label={`Remove ${item.name}`}
                      onClick={() => {
                        if (
                          update(
                            (current) => current.filter((other) => other.id !== item.id),
                            'Template removed.',
                          )
                        )
                          setRemoved(item);
                      }}
                    >
                      Remove
                    </button>
                  </div>
                </>
              )}
            </article>
          );
        })}
      </div>
      {removed && (
        <button
          className="button secondary"
          onClick={() => {
            if (
              update(
                (current) => [...current.filter((item) => item.id !== removed.id), removed],
                'Prompt restored.',
              )
            )
              setRemoved(null);
          }}
        >
          Undo prompt removal
        </button>
      )}
      {manual && (
        <label>
          Copy saved prompt manually
          <textarea readOnly rows={8} value={manual} onFocus={(e) => e.target.select()} />
        </label>
      )}
    </section>
  );
}
