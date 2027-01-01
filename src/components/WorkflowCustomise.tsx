import { useState } from 'react';
import { workflowTemplateId } from '../lib/templates';
import PromptBuilder from './PromptBuilder';

/** Prompt builder for one workflow step, with feedback beside the step being edited. */
export default function WorkflowCustomise({
  workflowId,
  title,
  base,
  checks,
}: {
  workflowId: string;
  title: string;
  base: string;
  checks: string[];
}) {
  const [message, setMessage] = useState('');
  const [manual, setManual] = useState('');
  const copy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setManual('');
      setMessage('Customised prompt copied.');
    } catch {
      setManual(text);
      setMessage('Clipboard is unavailable. Copy from the field below.');
    }
  };
  return (
    <>
      <PromptBuilder
        activity={{ id: workflowTemplateId(workflowId), title }}
        base={base}
        checks={checks}
        copy={copy}
        notify={setMessage}
      />
      {message && <p role="status">{message}</p>}
      {manual && (
        <label className="copy-control">
          Copy customised prompt manually
          <textarea readOnly rows={8} value={manual} onFocus={(event) => event.target.select()} />
        </label>
      )}
    </>
  );
}
