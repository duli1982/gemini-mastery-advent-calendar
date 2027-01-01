import { ArrowRight } from 'lucide-react';
import { tasks } from '../content/work';
import type { Filters, TaskId } from '../types';
export const newFilters = (): Filters => ({
  search: '',
  department: '',
  tool: '',
  savedOnly: false,
  task: '',
  maxMinutes: 0,
  level: '',
});
export function TaskShortcuts({
  selected = '',
  onChoose,
}: {
  selected?: TaskId | '';
  onChoose: (task: TaskId) => void;
}) {
  return (
    <div className="task-shortcuts" role="group" aria-label="Choose a work task">
      {tasks.map((t) => (
        <button
          key={t.id}
          className={selected === t.id ? 'active' : ''}
          aria-pressed={selected === t.id}
          onClick={() => onChoose(t.id)}
        >
          {t.title}
          <ArrowRight size={15} />
        </button>
      ))}
    </div>
  );
}
export function ExtraFilters({
  filters,
  onChange,
}: {
  filters: Filters;
  onChange: (patch: Partial<Filters>) => void;
}) {
  return (
    <div className="extra-filters">
      <label>
        Task
        <select
          aria-label="Task"
          value={filters.task || ''}
          onChange={(e) => onChange({ task: e.target.value as TaskId | '' })}
        >
          <option value="">All tasks</option>
          {tasks.map((t) => (
            <option key={t.id} value={t.id}>
              {t.title}
            </option>
          ))}
        </select>
      </label>
      <label>
        Activity time
        <select
          aria-label="Activity time"
          value={filters.maxMinutes || 0}
          onChange={(e) => onChange({ maxMinutes: Number(e.target.value) })}
        >
          <option value={0}>Any duration</option>
          <option value={10}>Up to 10 min</option>
          <option value={15}>Up to 15 min</option>
          <option value={20}>Up to 20 min</option>
        </select>
      </label>
      <label>
        Experience
        <select
          aria-label="Experience"
          value={filters.level || ''}
          onChange={(e) => onChange({ level: e.target.value as Filters['level'] })}
        >
          <option value="">Any experience</option>
          {['Starter', 'Building confidence', 'Advanced'].map((v) => (
            <option key={v}>{v}</option>
          ))}
        </select>
      </label>
    </div>
  );
}
