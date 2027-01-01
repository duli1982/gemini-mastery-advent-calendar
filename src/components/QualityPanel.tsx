import { useState } from 'react';
import { qualityChecks } from '../content/quality';
import CopyText from './CopyText';
export default function QualityPanel({
  initial = 'facts',
  standalone = false,
}: {
  initial?: string;
  standalone?: boolean;
}) {
  const [selected, setSelected] = useState(initial);
  const check = qualityChecks.find((c) => c.id === selected) || qualityChecks[0];
  return (
    <section className={standalone ? 'container phase2-page quality-page' : 'quality-panel'}>
      <p className="eyebrow">A FINAL HUMAN REVIEW</p>
      {standalone ? <h1>Before You Send</h1> : <h2>Before You Send</h2>}
      <p>
        Use a review prompt in your approved Google tool, then check the original evidence yourself. This
        website does not inspect or verify your output.
      </p>
      <div className="quality-choices" role="group" aria-label="Choose a review">
        {qualityChecks.map((c) => (
          <button key={c.id} aria-pressed={selected === c.id} onClick={() => setSelected(c.id)}>
            {c.title}
          </button>
        ))}
      </div>
      <div className="quality-detail">
        <h3>{check.title}</h3>
        <p>{check.question}</p>
        <pre>{check.prompt}</pre>
        <CopyText text={check.prompt} label="Copy review prompt" />
        <p className="small">
          Replace bracketed fields inside your approved application. Resolve uncertainties before sending or
          using the result.
        </p>
      </div>
    </section>
  );
}
