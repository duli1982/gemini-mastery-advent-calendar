import { useState } from 'react';
import { fillBlanks, findBlanks } from '../lib/blanks';
import CopyText from './CopyText';

/** Boxes for the [blanks] in a prompt. Typed details stay in memory and are never stored. */
export default function FillBlanks({ prompt, name }: { prompt: string; name?: string }) {
  const [values, setValues] = useState<Record<string, string>>({});
  const blanks = findBlanks(prompt);
  if (!blanks.length) return null;
  const left = blanks.filter((blank) => !values[blank]?.trim()).length;
  return (
    <details className="fill-blanks">
      <summary>Fill in the blanks ({blanks.length})</summary>
      <p className="small">
        These details are not saved or sent. Leave out personal and confidential information, and add it in
        your approved Google tool.
      </p>
      <div className="builder-grid">
        {blanks.map((blank) => (
          <label key={blank}>
            [{blank}]
            <input
              maxLength={300}
              autoComplete="off"
              value={values[blank] || ''}
              onChange={(event) => setValues({ ...values, [blank]: event.target.value })}
            />
          </label>
        ))}
      </div>
      <CopyText text={fillBlanks(prompt, values)} label="Copy with my details" name={name} />
      <p className="small">
        {left
          ? `${left} ${left === 1 ? 'blank stays' : 'blanks stay'} in [brackets] when you copy.`
          : 'All blanks are filled.'}
      </p>
    </details>
  );
}
