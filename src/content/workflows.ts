export interface WorkflowStep {
  tool: string;
  title: string;
  prompt: string;
  output: string;
  check: string;
}
export interface Workflow {
  id: string;
  title: string;
  summary: string;
  departments: string[];
  tools: string[];
  minutes: number;
  quickMinutes: number;
  inputs: string[];
  deliverable: string;
  sample: string;
  answer: string;
  template: string;
  steps: WorkflowStep[];
  related: string[];
  quality: string;
  checked: string;
  fallback: string;
  quickPrompt: string;
}
export const workflowReferences = [
  { title: 'Google Docs guidance', url: 'https://support.google.com/docs/answer/14206696?hl=en' },
  { title: 'Google Sheets guidance', url: 'https://support.google.com/docs/answer/14356410?hl=en' },
  { title: 'Google Slides guidance', url: 'https://support.google.com/docs/answer/14355071?hl=en' },
];
export const appLinks: Record<string, string> = {
  Docs: 'https://docs.google.com/document/',
  Sheets: 'https://sheets.google.com/',
  Slides: 'https://slides.google.com/',
  Gmail: 'https://mail.google.com/',
};
type Seed = Omit<Workflow, 'checked' | 'fallback' | 'quickPrompt' | 'quickMinutes' | 'steps'> & {
  steps: [string, string, string, string, string][];
};
function make(s: Seed): Workflow {
  return {
    ...s,
    checked: '2026-12-29',
    quickMinutes: Math.max(5, Math.round(s.minutes / 3)),
    fallback:
      'If Gemini is unavailable, complete the same extraction and drafting manually in Docs. Reproduce calculations in Sheets using formulas. Copy only reviewed outputs between apps and keep the same checkpoints.',
    quickPrompt: `Using [permitted source information], help me create ${s.deliverable}. Keep each part short and follow [the output template]. Then add two lists of up to five points: missing inputs and checks before use. Separate confirmed facts, calculations, assumptions and proposed actions. Do not invent owners, deadlines, policy or causal explanations. I will check sources and calculations before using the result.`,
    steps: s.steps.map(([tool, title, prompt, output, check]) => ({
      tool,
      title,
      prompt:
        prompt +
        ' Use only supplied information. List missing inputs and keep assumptions separate. Return a draft for human review.',
      output,
      check,
    })),
  };
}
export const workflows: Workflow[] = [
  make({
    id: 'weekly-report',
    title: 'Weekly performance reporting',
    summary: 'Connect checked service figures, a weekly update and a focused review agenda.',
    departments: ['Reporting', 'Operations', 'Leadership'],
    tools: ['Sheets', 'Docs'],
    minutes: 25,
    inputs: [
      'Comparable current and prior figures with definitions',
      'Known incidents and source dates',
      'Audience and the decision required',
    ],
    deliverable: 'a checked KPI table, a one-page update and a review agenda',
    sample:
      'Fictional Service A last week: received 100, completed 90. This week: received 120, completed 108. Completion ratio means completed divided by received. Tuesday intake rose, with no confirmed cause.',
    answer:
      'Completion ratio is 90% in both weeks. Received and completed volumes each rose 20%. The ratio changed by 0 percentage points. Tuesday intake does not establish a cause.',
    template:
      'Metric\tPrior\tCurrent\tChange\tDefinition\tSource\nKnown context\nOpen question\nProposed action\nOwner to confirm',
    steps: [
      [
        'Sheets',
        'Validate the numbers',
        'Build a metric table from [source figures]. Show numerators, denominators and formulas. Compare like periods and separate percentage changes from percentage points.',
        'A verified comparison table',
        'Recalculate every ratio against the original data.',
      ],
      [
        'Docs',
        'Explain the change',
        'Using [checked table] and [incident notes], draft a weekly update. Separate observations, documented context and causal hypotheses. Add source labels beside each material claim.',
        'A source-labelled weekly narrative',
        'Remove explanations that lack evidence.',
      ],
      [
        'Docs',
        'Prepare the review',
        'From [reviewed update], create a 15-minute agenda with decisions, questions and proposed owners. Mark all unconfirmed dates and owners.',
        'A review agenda and action proposal',
        'Confirm responsibilities directly before treating them as commitments.',
      ],
    ],
    related: ['business-10', 'guided-11'],
    quality: 'numbers',
  }),
  make({
    id: 'meeting-system',
    title: 'Meeting preparation through follow-up',
    summary: 'Connect the pre-read, discussion and confirmed actions in a repeatable meeting system.',
    departments: ['Operations', 'Leadership', 'Project Management'],
    tools: ['Docs', 'Gmail'],
    minutes: 20,
    inputs: [
      'Meeting objective, attendees and background notes',
      'Unresolved issues and permitted meeting notes',
      'Confirmed agreements and next actions',
    ],
    deliverable: 'an agenda, a confirmed action log and a follow-up draft',
    sample:
      'Fictional meeting objective: agree a small trial. Morgan will draft the outline by 8 January 2027. A review after two weeks was suggested but not agreed. Trial start date is undecided.',
    answer:
      'One confirmed action is Morgan drafting the outline by 8 January. The start date remains undecided. The two-week review is a suggestion needing confirmation.',
    template:
      'Decision\tEvidence\nAction\tOwner\tConfirmed date\tStatus\nProposal needing confirmation\nFollow-up draft',
    steps: [
      [
        'Docs',
        'Prepare the decision',
        'Use [background notes] to prepare an agenda for [meeting objective]. Separate known facts, open questions, proposals and the specific decision needed.',
        'An agenda and pre-read',
        'Check attendees and decision authority before sharing.',
      ],
      [
        'Docs',
        'Confirm the record',
        'From [permitted meeting notes], separate decisions, confirmed actions and suggestions. Give each action its exact owner and agreed date. Label missing details to confirm.',
        'A draft action and decision log',
        'Ask participants to confirm disputed entries.',
      ],
      [
        'Gmail',
        'Prepare the follow-up',
        'Using [confirmed log], draft a concise follow-up email. Include only agreed commitments. Put unresolved proposals in a questions section. Return the draft without sending.',
        'A follow-up email draft',
        'Verify recipients and commitments before manually sending.',
      ],
    ],
    related: ['business-02', 'business-09'],
    quality: 'commitments',
  }),
  make({
    id: 'onboarding',
    title: 'Employee onboarding plan',
    summary: 'Create an achievable first week from approved role and team instructions.',
    departments: ['HR', 'Learning & Development', 'Operations'],
    tools: ['Docs', 'Sheets'],
    minutes: 30,
    inputs: [
      'Approved role and learning resources',
      'Confirmed access requirements',
      'Starter schedule and support availability',
    ],
    deliverable: 'a first-week plan, an access checklist and a manager review agenda',
    sample:
      'Fictional starter joins Monday. Procedure A takes 45 minutes. System access is pending. A buddy is available Tuesday 10:00–11:00. Live work requires manager confirmation in this scenario.',
    answer:
      'Use Monday for Procedure A and access follow-up. Put the buddy session in the Tuesday hour. Keep practice conditional on access and live work conditional on manager confirmation.',
    template:
      'Day\tOutcome\tResource\tDuration\tDependency\tSupport\nAccess item\tOwner to confirm\tStatus\nManager questions',
    steps: [
      [
        'Docs',
        'Identify requirements',
        'Read [approved role and team instructions]. Extract first-week outcomes, access dependencies and permitted practice. Give a source for each requirement and do not invent mandatory training.',
        'A requirements and dependencies list',
        'Confirm source versions and applicability.',
      ],
      [
        'Sheets',
        'Build the first week',
        'Using [checked requirements], [working pattern] and [support availability], create a daily plan. Show durations and dependencies. Keep unavailable access visible.',
        'A sequenced first-week schedule',
        'Check total time and avoid tasks blocked by missing access.',
      ],
      [
        'Docs',
        'Prepare the check-in',
        'Turn [first-week plan] into a starter checklist and manager check-in agenda. Include questions about access, workload and understanding, and approvals still needed.',
        'A checklist and check-in agenda',
        'Have the manager confirm the plan before use.',
      ],
    ],
    related: ['business-14', 'guided-07'],
    quality: 'sources',
  }),
  make({
    id: 'recruitment-pack',
    title: 'Recruitment preparation pack',
    summary: 'Turn approved job requirements into structured intake and interview preparation.',
    departments: ['Recruitment', 'HR', 'Leadership'],
    tools: ['Docs', 'Sheets'],
    minutes: 30,
    inputs: [
      'Approved role requirements and essential criteria',
      'Hiring-manager intake notes',
      'Interview format and approved assessment process',
    ],
    deliverable: 'an intake summary, job-related questions and a blank evidence table',
    sample:
      'Fictional role criteria: spreadsheet reconciliation and stakeholder communication. Intake requests examples of resolving mismatched totals. Interview time is 30 minutes. No candidate records are supplied.',
    answer:
      'Prepare one question about reconciling mismatched totals and one about explaining findings to stakeholders. Map each to the approved criterion. Leave assessment conclusions empty until evidence is gathered through the approved process.',
    template:
      'Criterion\tQuestion\tFollow-up\tEvidence to capture\nIntake question\tOwner to confirm\nInterview agenda',
    steps: [
      [
        'Docs',
        'Clarify the role',
        'Using [approved role description] and [intake notes], separate essential criteria, preferences and unresolved requirements. Include only job-related criteria with a source. Flag contradictions.',
        'A source-linked role brief',
        'Confirm criteria through the existing organisational process.',
      ],
      [
        'Docs',
        'Prepare questions',
        'From [confirmed criteria], draft structured questions and neutral follow-ups for [interview format]. Map each question to its criterion. Avoid unrelated personal characteristics.',
        'An interview question set',
        'Review relevance, consistency and accessibility with the hiring team.',
      ],
      [
        'Sheets',
        'Prepare evidence capture',
        'Create a blank evidence table for [criteria] and a timed agenda for [interview length]. Keep observations separate from conclusions. Do not rank candidates or make selection decisions.',
        'A blank evidence table and agenda',
        'Use the approved assessment process and human decision makers.',
      ],
    ],
    related: ['business-06', 'guided-14'],
    quality: 'bias',
  }),
  make({
    id: 'invoice-review',
    title: 'Invoice exception review',
    summary: 'Apply supplied rules to invoice records and prepare clear requests for clarification.',
    departments: ['Finance', 'Procurement', 'Operations'],
    tools: ['Sheets', 'Docs'],
    minutes: 25,
    inputs: [
      'Permitted invoice extract with unique IDs',
      'Supplied exception rules and fixed review date',
      'Documented ownership and escalation arrangements',
    ],
    deliverable: 'an exception queue, a correction log and clarification drafts',
    sample:
      'Fictional review date: 15 January 2027. Rule: flag unpaid invoices due before that date, or a missing PO. INV-101: due 10 January, unpaid, PO-1. INV-102: due 20 January, unpaid, no PO. INV-103: due 5 January, paid, PO-3.',
    answer:
      'Flag INV-101 as overdue under the supplied rule and INV-102 for missing PO. INV-103 is not overdue unpaid work. These flags do not establish fraud or a policy breach.',
    template:
      'Invoice ID\tRule\tEvidence\tReview status\tQuestion\tOwner to confirm\nCorrection log\nClarification draft',
    steps: [
      [
        'Sheets',
        'Validate the extract',
        'Preserve [original invoice extract]. Check required fields, date formats, duplicate IDs and missing values. Return proposed corrections without merging or deleting records.',
        'A validation table and correction log',
        'Inspect each proposed correction against the source.',
      ],
      [
        'Sheets',
        'Apply the rules',
        'Using [validated copy], [exception rules] and [fixed review date], create an exception queue as one table with one row per invoice record. Do not split a record across tables. Use these columns: Row ID | Status (Confirmed exception, Missing information, Review item or No flag) | Flags, separated by commas | Fields and rules cited | Question for the reviewer. Do not infer wrongdoing.',
        'A rule-based exception queue',
        'Reproduce every flag, including paid invoices and date boundaries.',
      ],
      [
        'Docs',
        'Prepare clarification',
        'From [reviewed queue], draft a neutral request per issue with invoice ID, observed facts, information needed and proposed routing. Do not invent payment promises or send anything.',
        'Clarification drafts for review',
        'Confirm recipient, evidence and any proposed response date.',
      ],
    ],
    related: ['business-19', 'guided-12'],
    quality: 'numbers',
  }),

  make({
    id: 'knowledge-pack',
    title: 'Knowledge and training package',
    summary: 'Turn approved expert notes into a procedure, practice task and knowledge check.',
    departments: ['Learning & Development', 'HR', 'IT', 'Quality'],
    tools: ['Docs', 'Sheets'],
    minutes: 35,
    inputs: [
      'Current approved procedure and expert notes',
      'Learner role and prerequisites',
      'Known exceptions and an available reviewer',
    ],
    deliverable: 'a source-linked procedure, a fictional practice task and a separate answer guide',
    sample:
      'Fictional procedure v2 requires recording request ID, checking service category and referring missing categories to the owner. An expert note suggests guessing the category to save time. This conflicts with v2.',
    answer:
      'Use procedure v2. Record the ID, check category and refer missing information. Flag the expert suggestion for review. A practice request with a missing category should lead to referral in the separate answer guide.',
    template:
      'Step\tInstruction\tSource\tException\nPractice task\nAnswer guide — separate\nReviewer questions',
    steps: [
      [
        'Docs',
        'Resolve the sources',
        'Compare [current procedure] with [expert notes]. Extract supported steps with source names and section references. List conflicts and unanswered questions. Do not turn anecdotes into requirements.',
        'A source map and conflict register',
        'Resolve contradictory instructions with the process owner.',
      ],
      [
        'Docs',
        'Write and practise',
        'Using [confirmed source map], draft a short procedure for [learner role]. Include prerequisites, steps and exceptions. Create one fictional practice case and put the answer guide in a separate section.',
        'A procedure and separate practice package',
        'Try the exercise before revealing the answer guide.',
      ],
      [
        'Sheets',
        'Plan maintenance',
        'Create a review register for [procedure and practice package]. Track source version, owner to confirm, review date and open gaps. Add a short knowledge check with evidence-based answers.',
        'A maintenance register and knowledge check',
        'Have a competent reviewer validate the final instructions.',
      ],
    ],
    related: ['guided-07', 'business-14'],
    quality: 'consistency',
  }),
  make({
    id: 'process-improvement',
    title: 'Process improvement experiment',
    summary: 'Turn a process complaint into a small, measurable experiment.',
    departments: ['Operations', 'Continuous Improvement', 'Quality', 'Project Management'],
    tools: ['Docs', 'Sheets'],
    minutes: 30,
    inputs: [
      'Process description and specific observed problem',
      'Baseline including review and correction effort',
      'Constraints, risks and permission for a trial',
    ],
    deliverable: 'a process map, a trial plan and a measurement sheet',
    sample:
      'Fictional baseline: 5 requests took 12 minutes each including checking. Trial: 5 equivalent requests took 9 minutes each including checking. Baseline had 1 correction, trial had 2. Trial setup took 30 minutes. Sample size is small.',
    answer:
      'Processing totals are 60 and 45 minutes, a 15-minute difference. Including setup, trial effort is 75 minutes. Corrections rose from 1 to 2. These observations do not establish lasting productivity improvement.',
    template:
      'Problem\tEvidence\tProposed change\tRisk\nMeasure\tBaseline\tTrial\nSetup time\nChecking and correction time\nDecision criteria\nReview decision',
    steps: [
      [
        'Docs',
        'Define the problem',
        'Map [current process]. Separate evidence for the problem from assumptions. Propose one small change with constraints, risks and permission needed.',
        'A process map and testable proposal',
        'Confirm trial boundaries with the process owner.',
      ],
      [
        'Sheets',
        'Design a fair comparison',
        'Create a measurement sheet from [baseline]. Include setup, task, checking, corrections, maintenance and quality. Define comparable work and explicit success and stopping criteria.',
        'A measurement plan and trial log',
        'Avoid counting drafting speed as total time saved.',
      ],
      [
        'Docs',
        'Review observations',
        'Using [completed measurement sheet], show the arithmetic, quality changes, sample limitations and uncertainty. Recommend continue, revise or stop only against [agreed criteria].',
        'A trial review with limitations',
        'Have the owner review quality before expanding the trial.',
      ],
    ],
    related: ['business-17', 'guided-24'],
    quality: 'assumptions',
  }),
  make({
    id: 'management-pack',
    title: 'Management reporting pack',
    summary: 'Turn a checked service report into a decision brief and presentation outline.',
    departments: ['Leadership', 'Reporting', 'Finance'],
    tools: ['Sheets', 'Docs', 'Slides'],
    minutes: 35,
    inputs: [
      'Checked figures with source dates and definitions',
      'Decision required and audience',
      'Comparable options and known constraints',
    ],
    deliverable: 'a decision brief, five-slide outline and list of assumptions to challenge',
    sample:
      'Fictional one-month pilot. A: 20 setup hours plus 5 support hours per week for 4 weeks. B: 8 setup hours plus 9 support hours per week for 4 weeks. Available capacity is 42 hours. Quality effects are unknown.',
    answer:
      'A needs 40 hours, B needs 44 hours. A fits the 42-hour estimate, while B exceeds it by 2 hours. Unknown quality effects require testing. This is a capacity comparison and does not establish financial return.',
    template:
      'Decision required\nOption\tSetup hours\tSupport hours\tTotal\tConstraint\tAssumption\nSlide\tMessage\tEvidence\tDecision\nApproval questions',
    steps: [
      [
        'Sheets',
        'Check the comparison',
        'From [option figures], compare the same scope and time horizon. Show formulas, constraints and missing measures. Separate effort from money and do not invent conversion rates.',
        'A verified option comparison',
        'Recalculate totals and verify the time horizon.',
      ],
      [
        'Docs',
        'Write the decision brief',
        'Using [checked comparison], draft a one-page brief for [management audience]. State the decision, trade-offs, unknowns, options and evidence. Make recommendations conditional on unresolved assumptions.',
        'A decision brief with assumptions',
        'Challenge the recommendation using a plausible alternative.',
      ],
      [
        'Slides',
        'Build the outline',
        'Turn [reviewed brief] into a five-slide outline with one message per slide, evidence and speaker notes. Paste the outline into Slides, or use Gemini in Slides if available, then review each slide.',
        'A presentation outline and review checklist',
        'Trace every number and recommendation back to the checked brief.',
      ],
    ],
    related: ['business-20', 'guided-17'],
    quality: 'assumptions',
  }),
  make({
    id: 'stakeholder-change',
    title: 'Stakeholder communications',
    summary: 'Adapt one approved change brief into consistent messages for different audiences.',
    departments: ['Communications', 'HR', 'Account Management', 'Project Management'],
    tools: ['Docs', 'Gmail'],
    minutes: 20,
    inputs: [
      'Approved facts and unresolved questions',
      'Audiences, channels and required actions',
      'Confirmed communication owner and release arrangements',
    ],
    deliverable: 'an audience map, consistent drafts and a publication checklist',
    sample:
      'Fictional approved change: a request form adds an optional reference field on 1 February 2027. Existing submission channels remain available. No change to response targets has been approved.',
    answer:
      'State that the field is optional and existing channels remain available. Do not promise faster responses or imply a mandatory process change. Ask the owner about unresolved launch arrangements.',
    template: 'Audience\tNeed\tAction\tChannel\nCore facts\nMessage draft\nOpen question\nApproval checklist',
    steps: [
      [
        'Docs',
        'Create a fact sheet',
        'From [approved change brief], extract confirmed facts, dates, actions and exclusions. List unanswered questions separately. Build an audience map without inventing concerns.',
        'A fact sheet and audience map',
        'Confirm facts and timing are authorised for the audience.',
      ],
      [
        'Docs',
        'Draft the messages',
        'Using [checked fact sheet], draft an operational message and manager briefing for [audiences]. Adapt tone and detail while keeping dates, conditions and requested actions identical.',
        'Two audience-specific drafts',
        'Compare every draft against the same approved facts.',
      ],
      [
        'Gmail',
        'Prepare release and replies',
        'Create a publication checklist and draft email from [reviewed messages]. Include recipients to confirm, approval status and likely questions with source-backed answers. Keep unknown answers explicit. Return drafts without sending.',
        'A release checklist and response guide',
        'Obtain required editorial approval and check recipients manually.',
      ],
    ],
    related: ['guided-16', 'business-04'],
    quality: 'email',
  }),
  make({
    id: 'operational-handover',
    title: 'Operational handover',
    summary: 'Give the next colleague a usable view of open work, risks and immediate actions.',
    departments: ['Operations', 'IT', 'Account Management', 'Project Management'],
    tools: ['Sheets', 'Docs'],
    minutes: 20,
    inputs: [
      'Open-work register and last verified update',
      'Known risks, dependencies and confirmed commitments',
      'Incoming colleague role and access needs',
    ],
    deliverable: 'a prioritised handover, a next-action register and an acknowledgement checklist',
    sample:
      'Fictional R-10 waits for a customer document; no due date agreed. R-11 has a confirmed review at 09:00 on 6 January 2027 with Casey. R-12 closed yesterday. The incoming colleague lacks register access.',
    answer:
      'Put the confirmed R-11 review in immediate actions. Keep R-10 waiting without inventing a deadline. Record R-12 as closed context. Make register access a handover dependency.',
    template:
      'Work ID\tStatus\tEvidence timestamp\tNext action\tOwner\tConfirmed date\tDependency\nRisk\nAccess needs\nAcknowledgement',
    steps: [
      [
        'Sheets',
        'Reconcile open work',
        'Review [register] as of [fixed handover time]. Separate open, waiting and closed items. Flag stale or contradictory entries without silently changing the source.',
        'A verified handover register',
        'Compare status and dates against the latest permitted evidence.',
      ],
      [
        'Docs',
        'Prioritise actions',
        'Using [checked register] and [confirmed commitments], draft immediate actions, risks, dependencies and access needs. Give reasons for priorities and label missing owners.',
        'A practical handover brief',
        'Check that every urgent item has supporting evidence.',
      ],
      [
        'Docs',
        'Confirm receipt',
        'Create an acknowledgement checklist for [incoming colleague]. Ask them to verify access, clarify unknowns and confirm accepted actions. Draft a follow-up without implying acceptance has occurred.',
        'An acknowledgement checklist and follow-up draft',
        'Confirm ownership directly before treating the handover as accepted.',
      ],
    ],
    related: ['guided-23', 'business-09'],
    quality: 'commitments',
  }),
];
export const departmentNotes: Record<string, string> = {
  Finance: 'Use supplied accounting rules, a fixed review date and reproducible calculations.',
  HR: 'Use approved role and learning information. Confirm requirements with the responsible owner.',
  Recruitment:
    'Use approved job-related criteria and neutral questions. Keep hiring decisions in the human assessment process.',
  Operations: 'Make queue status, dependencies and confirmed commitments visible.',
  Reporting: 'State definitions, denominators, reporting periods and source dates.',
  Leadership: 'Make decisions and trade-offs explicit. Challenge assumptions before committing.',
  Procurement: 'Keep supplier evidence, missing information and proposed clarifications separate.',
  'Learning & Development':
    'Keep practice inputs separate from answers and verify instructions with the owner.',
  IT: 'Check access dependencies, incident context and the receiving colleague’s ability to act.',
  Quality: 'Trace requirements to an approved source and keep an explicit review record.',
  'Continuous Improvement':
    'Include checking, correction and setup effort when comparing a trial with its baseline.',
  'Project Management': 'Separate agreed milestones from proposed dates and surface dependencies.',
  Communications: 'Use one approved fact sheet for every audience and confirm release arrangements.',
  'Account Management': 'Check stakeholder expectations against the latest agreed information.',
};
export const workflowDepartments = Object.keys(departmentNotes);
export function workflowMatches(w: Workflow, query = '', department = '', tool = '', minutes = 0) {
  const words = query
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((x) => x && !['a', 'an', 'the', 'my', 'to', 'for', 'with'].includes(x));
  const text = [w.title, w.summary, ...w.departments, ...w.tools, ...w.inputs, w.deliverable]
    .join(' ')
    .toLowerCase();
  return (
    words.every((x) => text.includes(x)) &&
    (!department || w.departments.includes(department)) &&
    (!tool || w.tools.includes(tool)) &&
    (!minutes || w.minutes <= minutes)
  );
}
export function workflowText(w: Workflow) {
  return [
    w.title,
    w.summary,
    'INPUTS',
    ...w.inputs,
    'DELIVERABLE',
    w.deliverable,
    'QUICK PATH',
    w.quickPrompt,
    'COMPLETE PATH',
    ...w.steps.map(
      (s, i) => `${i + 1}. ${s.title} (${s.tool})\n${s.prompt}\nOutput: ${s.output}\nReview: ${s.check}`,
    ),
    'OUTPUT TEMPLATE',
    w.template,
    'FICTIONAL PRACTICE INPUTS',
    w.sample,
    'WORKED EXPLANATION — REVIEW AFTER TRYING',
    w.answer,
    'MANUAL ALTERNATIVE',
    w.fallback,
    'Sources checked ' + w.checked,
    ...workflowReferences.map((r) => r.url),
    'Not tested in your company tenant.',
  ].join('\n\n');
}
