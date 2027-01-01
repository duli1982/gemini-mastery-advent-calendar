export interface LearningMonth {
  month: number;
  name: string;
  theme: string;
  outcome: string;
  activities: string[];
  workflow: string;
}
export const learningMonths: LearningMonth[] = [
  {
    month: 1,
    name: 'January',
    theme: 'AI essentials and productivity',
    outcome: 'Clarify a task, practise checking and keep a useful work brief.',
    activities: ['guided-01', 'guided-05', 'business-01', 'business-24'],
    workflow: 'weekly-report',
  },
  {
    month: 2,
    name: 'February',
    theme: 'Emails and communication',
    outcome: 'Draft a clear message without losing conditions or inventing commitments.',
    activities: ['guided-02', 'guided-03', 'business-04', 'business-13'],
    workflow: 'stakeholder-change',
  },
  {
    month: 3,
    name: 'March',
    theme: 'Meetings and collaboration',
    outcome: 'Prepare a meeting and turn confirmed decisions into usable next actions.',
    activities: ['business-02', 'guided-04', 'business-09', 'guided-23'],
    workflow: 'meeting-system',
  },
  {
    month: 4,
    name: 'April',
    theme: 'Data and spreadsheets',
    outcome: 'Check a dataset, explain a change and reproduce the calculations.',
    activities: ['guided-10', 'business-08', 'guided-11', 'business-10'],
    workflow: 'weekly-report',
  },
  {
    month: 5,
    name: 'May',
    theme: 'Research and source-based answers',
    outcome: 'Use permitted sources and inspect the evidence behind every important claim.',
    activities: ['guided-06', 'guided-09', 'business-03', 'business-11'],
    workflow: 'knowledge-pack',
  },
  {
    month: 6,
    name: 'June',
    theme: 'Documentation and knowledge sharing',
    outcome: 'Turn approved information into a procedure and learning package.',
    activities: ['guided-07', 'guided-08', 'business-14', 'business-16'],
    workflow: 'knowledge-pack',
  },
  {
    month: 7,
    name: 'July',
    theme: 'Reusable instructions and assistants',
    outcome: 'Capture a repeatable method and test its instructions against varied examples.',
    activities: ['guided-19', 'guided-20', 'business-21', 'business-13'],
    workflow: 'operational-handover',
  },
  {
    month: 8,
    name: 'August',
    theme: 'Presentations and Google Vids',
    outcome: 'Build a checked story, presentation outline or process video.',
    activities: ['guided-17', 'guided-18', 'business-20', 'business-22'],
    workflow: 'management-pack',
  },
  {
    month: 9,
    name: 'September',
    theme: 'Workspace Studio and automation',
    outcome: 'Inspect a starter, variables and conditional paths before a controlled test.',
    activities: ['guided-21', 'guided-22', 'business-05', 'business-23'],
    workflow: 'meeting-system',
  },
  {
    month: 10,
    name: 'October',
    theme: 'Advanced business workflows',
    outcome: 'Apply transparent comparisons to finance, resourcing and recruitment preparation.',
    activities: ['guided-12', 'business-15', 'business-18', 'guided-14'],
    workflow: 'invoice-review',
  },
  {
    month: 11,
    name: 'November',
    theme: 'AI quality and verification',
    outcome: 'Challenge a recommendation and measure the complete effort of a trial.',
    activities: ['guided-15', 'business-07', 'business-17', 'guided-24'],
    workflow: 'process-improvement',
  },
  {
    month: 12,
    name: 'December',
    theme: 'Review, share and prepare',
    outcome: 'Review your toolkit and prepare to share a checked workflow.',
    activities: ['guided-23', 'guided-24', 'business-24', 'business-17'],
    workflow: 'operational-handover',
  },
];
