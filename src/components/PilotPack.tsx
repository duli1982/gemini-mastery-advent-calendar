import checklist from '../../PILOT-CHECKLIST.md?raw';
import { useState } from 'react';
import type { Route } from '../lib/core';
import { saveBlob } from '../lib/download';
const pilotGuide = [
  'SMARTER WORK EMPLOYEE PILOT — PROPOSED PROTOCOL',
  'Choose volunteers from Finance, HR or Recruitment, Operations and Reporting with varied experience. Ask each person to complete one work task and one fictional practice exercise.',
  'Observe whether the person finds the task unaided, prepares the right inputs, completes it in approved tools, checks the output and can repeat it next day.',
  'Record feature availability, setup, draft, review, correction and maintenance effort separately. Compare equivalent work and record the time unit and sample size.',
  'For Studio, inspect a narrow starter and private destinations. Test complete, missing, ambiguous and out-of-scope inputs. Test runs take real actions. Inspect activity and turn off training flows afterwards.',
  'Record actual results only through your approved company process. Do not upload employee work, performance records or company documents to this website.',
  'Pause a trial if it exposes unintended recipients, uses unavailable features without a fallback, produces unresolved factual or numerical errors, or needs unapproved access. Fix the issue before repeating.',
  'Decide continue, revise or stop from observed usability, total effort and quality. Keep setup effort and sample limitations visible. Do not turn a small pilot into company ROI or employee rankings.',
  'Repeat a useful workflow on another day and have a responsible owner confirm the next step. This document does not record a completed pilot.',
].join('\n\n');
const csv =
  'Task,Department,Feature available,Found without help,Setup minutes,Baseline task minutes,Baseline review minutes,Baseline correction minutes,Trial task minutes,Trial review minutes,Trial correction minutes,Maintenance minutes,Sample size,Usable result,Error or friction,Follow-up owner\n' +
  ','.repeat(15) +
  '\n';
const troubleshooting = [
  [
    'I cannot find a feature',
    'Check the official guidance and your organisation’s enabled tools. Use the activity or recipe’s manual alternative. Do not assume a beta feature is generally available.',
  ],
  [
    'The AI result is wrong or incomplete',
    'Return to the original source. Clarify the requested output and missing information, then rerun a small example. Recalculate numbers independently and keep unresolved facts visible.',
  ],
  [
    'A Studio flow did not run',
    'Inspect the chosen starter, test input, schedule and timezone. Review Studio activity for an error. Check supported steps and account limits using official help.',
  ],
  [
    'The flow used the wrong text',
    'Inspect the variable chips. Replace literal bracketed labels with values from the correct starter or prior step. Keep branch results inside their branch.',
  ],
  [
    'The flow sent an unexpected message',
    'Turn the flow off and inspect its activity, recipients and source. Turning it off does not undo earlier actions. Follow your existing internal process for any unintended disclosure.',
  ],
  [
    'A saved item is missing',
    'Check that you are using the same browser and origin. Import a valid backup to merge saves. Local previews and the live site have separate storage.',
  ],
];
export default function PilotPack({ navigate }: { navigate: (r: Route) => void }) {
  const [message, setMessage] = useState('');
  const download = (text: string, file: string, type: string) => {
    try {
      saveBlob(new Blob([text], { type }), file);
      setMessage('Download started.');
    } catch {
      setMessage('Download could not start. Use the protocol shown below.');
    }
  };
  return (
    <section className="container phase2-page pilot-page">
      <p className="eyebrow">TEST USEFULNESS WITH REAL OBSERVATIONS</p>
      <h1>Employee pilot pack</h1>
      <p className="page-intro">
        A proposed protocol and blank observation sheet for a small volunteer pilot. No completed pilot or
        measured benefit is claimed.
      </p>
      <div className="detail-actions">
        <button
          className="button primary"
          onClick={() => download(pilotGuide, 'smarter-work-pilot-protocol.txt', 'text/plain;charset=utf-8')}
        >
          Download pilot protocol
        </button>
        <button
          className="button secondary"
          onClick={() =>
            download(checklist, 'smarter-work-pilot-checklist.md', 'text/markdown;charset=utf-8')
          }
        >
          Download pilot checklist
        </button>
        <button
          className="button secondary"
          onClick={() => download(csv, 'smarter-work-pilot-observations.csv', 'text/csv;charset=utf-8')}
        >
          Download blank observation CSV
        </button>
        <button
          className="button secondary"
          onClick={() =>
            navigate({ track: null, day: null, view: 'workflows', workflow: 'process-improvement' })
          }
        >
          Design a fair experiment
        </button>
      </div>
      {message && <p role="status">{message}</p>}
      <section className="workflow-step">
        <h2>Run a small, useful trial</h2>
        <ol>
          <li>
            Include varied departments and confidence levels. Choose one work task and one fictional exercise
            per volunteer.
          </li>
          <li>
            Observe discovery, preparation, approved-tool access, output checking and saving without coaching.
          </li>
          <li>
            Measure comparable work, including checking and corrections. Record setup and maintenance
            separately.
          </li>
          <li>
            For Studio, test every branch and an excluded input. Inspect real activity and turn off the
            training flow.
          </li>
          <li>
            Review errors, missing features and repeatability before deciding to continue, revise or stop.
          </li>
        </ol>
        <p>
          Keep participant observations in your approved company process. The website does not collect pilot
          records.
        </p>
      </section>
      <section className="workflow-step">
        <h2>Troubleshooting</h2>
        {troubleshooting.map(([title, text]) => (
          <details key={title}>
            <summary>{title}</summary>
            <p>{text}</p>
          </details>
        ))}
      </section>
      <section className="workflow-step">
        <h2>Decision and evidence</h2>
        <p>
          Check whether a colleague can repeat the workflow tomorrow, whether the result is usable and what
          total effort was required. Include sample size, error rates, access limits and the person
          responsible for any follow-up.
        </p>
        <p>
          Pause on unresolved output errors, unintended recipients or unapproved access. Do not claim company
          savings or rank employees from a small trial.
        </p>
      </section>
    </section>
  );
}
