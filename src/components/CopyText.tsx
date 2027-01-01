import { useState, useEffect } from 'react';
export default function CopyText({
  text,
  label = 'Copy prompt',
  name,
}: {
  text: string;
  label?: string;
  name?: string;
}) {
  const [manual, setManual] = useState(false),
    [message, setMessage] = useState('');
  useEffect(() => {
    setManual(false);
    setMessage('');
  }, [text]);
  return (
    <div className="copy-control">
      <button
        className="button secondary"
        aria-label={name ? `${label}: ${name}` : undefined}
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(text);
            setManual(false);
            setMessage('Copied. Ready for your approved Google tool.');
          } catch {
            setManual(true);
            setMessage('Clipboard unavailable. Select and copy the text below.');
          }
        }}
      >
        {label}
      </button>
      {message && <p role="status">{message}</p>}
      {manual && (
        <label>
          Copy this text manually
          <textarea rows={7} readOnly value={text} onFocus={(e) => e.target.select()} />
        </label>
      )}
    </div>
  );
}
