import { useState } from 'react';
import type { Activity } from '../types';
import {
  buildPrompt,
  defaultOptions,
  readTemplates,
  writeTemplates,
  templateFor,
  type PromptOptions,
} from '../lib/templates';
export default function PromptBuilder({
  activity,
  base,
  checks,
  copy,
  notify,
}: {
  activity: Pick<Activity, 'id' | 'title'>;
  base: string;
  checks: string[];
  copy: (s: string) => void;
  notify: (s: string) => void;
}) {
  const [options, setOptions] = useState<PromptOptions>({ ...defaultOptions });
  const [name, setName] = useState('');
  const prompt = buildPrompt(base, options);
  const field = (key: keyof PromptOptions, label: string) => (
    <label>
      {label}
      <input
        maxLength={500}
        value={options[key]}
        onChange={(e) => setOptions({ ...options, [key]: e.target.value })}
      />
    </label>
  );
  return (
    <details className="prompt-builder">
      <summary>Customise this prompt</summary>
      <p>Set preferences here. Add business information in your approved Google application.</p>
      <div className="builder-grid">
        {field('audience', 'Audience')}
        <label>
          Tone
          <select value={options.tone} onChange={(e) => setOptions({ ...options, tone: e.target.value })}>
            {['Clear and professional', 'Concise and direct', 'Warm and supportive', 'Formal'].map((v) => (
              <option key={v}>{v}</option>
            ))}
          </select>
        </label>
        {field('format', 'Output format')}
        {field('outcome', 'Desired outcome')}
      </div>
      <details>
        <summary>More options</summary>
        <div className="builder-grid">
          {field('language', 'Language')}
          {field('requirements', 'Additional requirements')}
        </div>
      </details>
      <label>
        Template name
        <input
          maxLength={150}
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder={activity.title}
        />
      </label>
      <h4>Your customised prompt</h4>
      <pre tabIndex={0}>{prompt}</pre>
      <div className="work-actions">
        <button className="button primary" onClick={() => copy(prompt)}>
          Copy customised prompt
        </button>
        <button
          className="button secondary"
          onClick={() => {
            try {
              const saved = readTemplates(localStorage);
              const item = templateFor(activity, options, prompt, name);
              const start = new URLSearchParams(location.search).get('start');
              if (start) item.start = start;
              if (
                saved.some(
                  (t) => t.activityId === item.activityId && t.name === item.name && t.prompt === item.prompt,
                )
              ) {
                notify('This template is already saved in My Workspace.');
                return;
              }
              if (saved.length >= 100)
                throw Error('Your workspace holds 100 templates. Remove one before saving another.');
              writeTemplates(localStorage, [...saved, item]);
              window.dispatchEvent(new Event('workspace-updated'));
              notify('Template saved in My Workspace.');
            } catch (e) {
              notify(e instanceof Error ? e.message : 'Template could not be saved in this browser.');
            }
          }}
        >
          Save my template
        </button>
      </div>
      <h4>Before you send</h4>
      <ul>
        {checks.map((c) => (
          <li key={c}>{c}</li>
        ))}
      </ul>
      <p className="small">Review the result against your sources. These prompts guide your checks.</p>
    </details>
  );
}
