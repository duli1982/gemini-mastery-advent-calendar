import { ArrowRight, ChartColumn, FileText, Mail, Presentation } from 'lucide-react';
import type { Workflow } from '../content/workflows';
import type { Route } from '../lib/core';

export function WorkflowCards({ items, navigate }: { items: Workflow[]; navigate: (r: Route) => void }) {
  return (
    <div className="workflow-grid">
      {items.map((w) => {
        const Icon = w.tools.includes('Slides')
          ? Presentation
          : w.tools.includes('Gmail')
            ? Mail
            : w.tools[0] === 'Sheets'
              ? ChartColumn
              : FileText;
        return (
          <article className="workflow-card" key={w.id}>
            <div className="card-category">
              <Icon size={20} aria-hidden="true" />
              <span className="eyebrow">Complete workflow · {w.minutes} min</span>
            </div>
            <h3>{w.title}</h3>
            <p>{w.summary}</p>
            <p className="workflow-tools">{w.tools.join(' → ')}</p>
            <p className="small">{w.departments.join(' · ')}</p>
            <button
              className="button primary"
              onClick={() => navigate({ track: null, day: null, view: 'workflows', workflow: w.id })}
            >
              Open workflow<span className="sr-only"> {w.title}</span>
              <ArrowRight size={16} aria-hidden="true" />
            </button>
          </article>
        );
      })}
    </div>
  );
}
