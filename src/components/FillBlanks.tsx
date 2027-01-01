import { sortBlanks } from '../lib/blanks';

export type BlankValues = Record<string, string>;

/**
 * Boxes for the short [blanks] in a prompt, and a list of the documents to add in Google.
 * The parent keeps the typed details in memory. They must never be stored.
 */
export default function FillBlanks({
  prompt,
  values,
  onChange,
  folded = false,
}: {
  prompt: string;
  values: BlankValues;
  onChange: (values: BlankValues) => void;
  folded?: boolean;
}) {
  const { details, materials } = sortBlanks(prompt);
  if (!details.length && !materials.length) return null;
  const left = details.filter((blank) => !values[blank]?.trim()).length;
  const content = (
    <>
      {details.length > 0 && (
        <>
          <div className="builder-grid">
            {details.map((blank) => (
              <label key={blank}>
                [{blank}]
                <input
                  maxLength={300}
                  autoComplete="off"
                  value={values[blank] || ''}
                  onChange={(event) => onChange({ ...values, [blank]: event.target.value })}
                />
              </label>
            ))}
          </div>
          <p className="small">
            {left
              ? `${left} ${left === 1 ? 'blank stays' : 'blanks stay'} in [brackets] when you copy. `
              : 'All boxes are filled. '}
            What you type is not saved or sent. Leave out personal and confidential information.
          </p>
        </>
      )}
      {materials.length > 0 && (
        <p className="blank-materials">
          <strong>Attach or paste in your Google tool:</strong> {materials.join(', ')}.
        </p>
      )}
    </>
  );
  if (!folded) return <div className="fill-blanks">{content}</div>;
  return (
    <details className="fill-blanks">
      <summary>{details.length ? `Fill in the blanks (${details.length})` : 'What to add in Google'}</summary>
      {content}
    </details>
  );
}
