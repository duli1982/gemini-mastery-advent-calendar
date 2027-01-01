import { useState, type ReactNode } from 'react';
import { Copy } from 'lucide-react';
import type { Activity } from '../types';
import {
  buildPrompt,
  defaultOptions,
  maxTemplates,
  readTemplates,
  templateFor,
  writeTemplates,
  type PromptOptions,
} from '../lib/templates';
import { fillBlanks, findBlanks } from '../lib/blanks';
import FillBlanks, { type BlankValues } from './FillBlanks';

const tones = ['Clear and professional', 'Concise and direct', 'Warm and supportive', 'Formal'];

/** One prompt to fill in, customise, copy and save. The copy button always copies the text on screen. */
export default function PromptBox({
  activity,
  base,
  copyLabel,
  copy,
  notify,
  actions,
}: {
  activity: Pick<Activity, 'id' | 'title'>;
  base: string;
  copyLabel: string;
  /** Use the page's own copy and message area. Without these, the box shows its own. */
  copy?: (text: string) => void;
  notify?: (text: string) => void;
  actions?: ReactNode;
}) {
  // A choice that has its own blank, such as [audience], starts empty and fills that blank.
  const asked = findBlanks(base);
  const keys = Object.keys(defaultOptions) as (keyof PromptOptions)[];
  const initial = { ...defaultOptions };
  for (const key of keys) if (asked.includes(key)) initial[key] = '';

  const [values, setValues] = useState<BlankValues>({});
  const [options, setOptions] = useState<PromptOptions>(initial);
  const [name, setName] = useState('');
  const [message, setMessage] = useState('');
  const [manual, setManual] = useState('');
  const tell = notify || setMessage;

  const added = { ...options };
  for (const key of keys) if (asked.includes(key)) added[key] = '';
  const customised = keys.some((key) => !asked.includes(key) && options[key] !== initial[key]);
  // The saved version: choices are included, details typed in the blanks are not.
  const chosen = fillBlanks(base, { ...options });
  const template = customised ? buildPrompt(chosen, added) : chosen;
  const prompt = fillBlanks(template, values);

  const copyHere = async () => {
    try {
      await navigator.clipboard.writeText(prompt);
      setManual('');
      setMessage('Copied. Ready for your approved Google tool.');
    } catch {
      setManual(prompt);
      setMessage('Clipboard unavailable. Select and copy the text below.');
    }
  };
  const save = () => {
    try {
      const saved = readTemplates(localStorage);
      const item = templateFor(activity, options, template, name);
      const start = new URLSearchParams(location.search).get('start');
      if (start) item.start = start;
      if (
        saved.some(
          (other) =>
            other.activityId === item.activityId && other.name === item.name && other.prompt === item.prompt,
        )
      ) {
        tell('This template is already saved in My Workspace.');
        return;
      }
      if (saved.length >= maxTemplates)
        throw Error(`Your workspace holds ${maxTemplates} templates. Remove one before saving another.`);
      writeTemplates(localStorage, [...saved, item]);
      window.dispatchEvent(new Event('workspace-updated'));
      tell('Template saved in My Workspace.');
    } catch (error) {
      tell(error instanceof Error ? error.message : 'Template could not be saved in this browser.');
    }
  };
  const field = (key: keyof PromptOptions, label: string) => (
    <label>
      {label}
      <input
        maxLength={500}
        value={options[key]}
        onChange={(event) => setOptions({ ...options, [key]: event.target.value })}
      />
    </label>
  );

  return (
    <div className="prompt-box">
      <div className="work-actions">
        <button className="button primary" onClick={() => (copy ? copy(prompt) : copyHere())}>
          <Copy size={16} />
          {copyLabel}
        </button>
        {actions}
      </div>
      {message && <p role="status">{message}</p>}
      {manual && (
        <label className="copy-control">
          Copy this text manually
          <textarea rows={7} readOnly value={manual} onFocus={(event) => event.target.select()} />
        </label>
      )}
      <FillBlanks prompt={chosen} values={values} onChange={setValues} />
      <pre tabIndex={0} aria-label="Prompt to copy">
        {prompt}
      </pre>
      <details className="prompt-builder">
        <summary>Customise this prompt</summary>
        <p>The prompt above updates as you choose.</p>
        <div className="builder-grid">
          {field('audience', 'Audience')}
          <label>
            Tone
            <select
              aria-label="Tone"
              value={options.tone}
              onChange={(event) => setOptions({ ...options, tone: event.target.value })}
            >
              {!initial.tone && <option value="">Choose a tone</option>}
              {tones.map((tone) => (
                <option key={tone}>{tone}</option>
              ))}
            </select>
          </label>
          {field('format', 'Output format')}
          {field('outcome', 'Desired outcome')}
          {field('language', 'Language')}
          {field('requirements', 'Additional requirements')}
        </div>
        <label>
          Template name
          <input
            maxLength={150}
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder={activity.title}
          />
        </label>
        <button className="button secondary" onClick={save}>
          Save my template
        </button>
        <p className="small">
          Saving keeps these choices for next time. Details typed in the blanks are left out.
        </p>
      </details>
    </div>
  );
}
