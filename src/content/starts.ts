import type { Activity } from '../types';

export const journeys = [
  {
    title: 'Write an email',
    query: 'email',
    question: 'What kind of email do you need?',
    options: [
      [
        'write',
        'Write a new email',
        4,
        'Draft a new email for [recipient] about [topic]. State the purpose first, then the confirmed facts and the requested next action. Keep it under 150 words.',
      ],
      ['reply', 'Reply to an email', 4],
      [
        'improve',
        'Improve an existing email',
        4,
        'Edit my draft for clarity and tone. Keep the meaning, dates and commitments intact. Return the revised email and flag any ambiguity.',
      ],
      [
        'thread',
        'Summarise an email thread',
        4,
        'Summarise the supplied thread. Separate confirmed decisions, outstanding questions and next actions. Cite the message supporting each commitment.',
      ],
      [
        'follow-up',
        'Follow up on an outstanding request',
        4,
        'Draft a courteous follow-up using the original request and subsequent messages. Identify what is outstanding and ask for an update.',
      ],
      [
        'complaint',
        'Answer a complaint',
        4,
        'Draft a calm, concise reply to the supplied complaint from [recipient], under 160 words. Acknowledge the concern, state only confirmed facts, answer each point briefly and give the next step. Below the email, list anything that needs approval, such as refunds, blame or legal wording.',
      ],
    ],
  },
  {
    title: 'Analyse data',
    query: 'analyse data',
    question: 'What do you need to check?',
    options: [
      ['data', 'Check a spreadsheet', 8],
      ['performance', 'Explain a performance change', 10],
      ['exceptions', 'Review invoice exceptions', 19],
      [
        'formula',
        'Get help with a spreadsheet formula',
        8,
        'Write a Google Sheets formula that will [what the formula should do]. My data is in [sheet and columns] and starts in row [first data row]. Explain each part in plain words, say how it treats blanks and errors, and give a small test I can check by hand. Say if I need semicolons instead of commas because my spreadsheet uses decimal commas.',
      ],
      [
        'report',
        'Write a monthly report',
        10,
        'Draft a monthly report for [audience] covering [month]. Use the supplied figures and notes. Show key results, changes from the previous month, issues, and next steps. Separate confirmed causes from possible ones.',
      ],
    ],
  },
  {
    title: 'Prepare a meeting',
    query: 'meeting preparation',
    question: 'What do you need for the meeting?',
    options: [
      ['agenda', 'Prepare an agenda and pre-read', 2],
      ['minutes', 'Turn notes into actions', 9],
      ['interview', 'Prepare interview questions', 6],
    ],
  },
  {
    title: 'Create a document',
    query: 'procedure',
    question: 'What do you want to document?',
    options: [
      ['brief', 'Write a one-page brief', 1],
      [
        'summarise',
        'Summarise a document',
        1,
        'Summarise the supplied document for [audience] in no more than [number of bullet points] bullet points. Keep figures, dates and conditions exact, name the section behind each point, and list decisions or actions separately.',
      ],
      [
        'translate',
        'Translate a text or email',
        1,
        'Translate the supplied text into [language] for [audience]. Keep names, figures, dates and meaning unchanged, and use a [formal or informal] tone. List any terms with more than one possible translation.',
      ],
      [
        'job-description',
        'Write a job description',
        6,
        'Draft a job description for [job title] in [team]. Use the supplied role notes to cover purpose, main duties, must-have and nice-to-have skills, and working pattern. Use plain, inclusive language and flag requirements that do not appear necessary for the duties.',
      ],
      ['faq', 'Create a source-backed FAQ', 3],
      [
        'procedure',
        'Document a process',
        22,
        'Write a clear procedure from the supplied process notes. Include purpose, prerequisites, ordered steps, exceptions and a final check.',
      ],
    ],
  },
  {
    title: 'Make a decision',
    query: 'compare options',
    question: 'What decision do you need to make?',
    options: [
      ['compare', 'Compare options', 7],
      ['blocker', 'Escalate a blocker', 12],
      ['proposal', 'Assess an improvement proposal', 15],
      [
        'priorities',
        'Plan my week',
        12,
        'Turn my supplied task list into a plan for [week]. I have about [available hours] hours. Order the tasks by deadline and effect on others, say why each is placed there, and list what could be moved, shared or dropped.',
      ],
      [
        'ideas',
        'Brainstorm ideas',
        15,
        'Suggest ten different ideas for [goal], given these limits: [limits]. Include at least two low-cost ones and keep similar ideas together. Return one table with these columns: Idea | Low cost? | Benefit | Risk | First small test. Keep each cell to one short line. Below the table, list up to five facts I need before choosing.',
      ],
    ],
  },
  {
    title: 'Prepare a presentation',
    query: 'presentation',
    question: 'What will you present?',
    options: [
      ['deck', 'Turn a report into slides', 20],
      [
        'pitch',
        'Present an improvement proposal',
        20,
        'Create a decision presentation for the supplied proposal. Show the problem, options, costs, risks, assumptions and decision needed.',
      ],
      [
        'update',
        'Brief a team on performance',
        20,
        'Create a short slide deck for the team. Show the verified figures, change from baseline, possible explanations and next actions.',
      ],
    ],
  },
  {
    title: 'Research a topic',
    query: 'research',
    question: 'What kind of research do you need?',
    options: [
      ['research', 'Prepare a research brief', 11],
      ['answer', 'Answer a question from sources', 3],
      ['policy', 'Check a policy', 16],
    ],
  },
  {
    title: 'Automate a task',
    query: 'automation',
    question: 'What should the automation do?',
    options: [
      ['incoming', 'Turn requests into a brief', 5],
      ['missing', 'Handle missing information', 23],
      ['reuse', 'Reuse a working method', 21],
    ],
  },
  {
    title: 'Create a video',
    query: 'video',
    question: 'What do you want to create?',
    options: [
      ['video', 'Explain a process in Google Vids', 22],
      ['storyboard', 'Plan a video storyboard', 22],
      [
        'script',
        'Write a narration script',
        22,
        'Write a short narration for the supplied process. Use plain language, preserve the order and flag any missing steps. Include a transcript.',
      ],
    ],
  },
] as const;

export const starts = journeys.flatMap((journey) =>
  journey.options.map(([id, title, day, prompt]) => ({ id, title, day, prompt, query: journey.query })),
);

/** Guidance for templates whose task differs from the lesson they are linked to. */
const ownGuides: Record<string, Partial<Activity['work']>> = {
  formula: {
    when: 'You know what a spreadsheet should calculate but not how to write it.',
    app: 'Google Sheets · Ask Gemini',
    appUrl: 'https://sheets.google.com/',
    inputs: ['What the formula should do', 'Sheet and column names', 'One example with a known answer'],
    template: 'Formula\nWhat each part does\nHow blanks and errors are treated\nTest and expected answer',
    checks: [
      'The formula gives the known answer for your example.',
      'Blank cells and text do not change the result unexpectedly.',
      'The range covers every row and no totals.',
    ],
  },
  report: {
    when: 'You need to explain a month of results to others.',
    app: 'Google Docs · Ask Gemini',
    appUrl: 'https://docs.google.com/document/',
    inputs: ['Checked figures for both months', 'Notes on issues and actions', 'Who will read it'],
    template: 'Key results\nChanges from last month\nIssues\nNext steps\nOpen questions',
    checks: [
      'Every figure matches the source.',
      'Both months cover comparable periods.',
      'Possible causes are not presented as facts.',
    ],
  },
  summarise: {
    when: 'You need the main points of a long document.',
    app: 'Google Docs · Ask Gemini',
    appUrl: 'https://docs.google.com/document/',
    inputs: ['A document you are allowed to use', 'Who the summary is for'],
    template: 'Main points\nDecisions\nActions\nSections to read in full',
    checks: [
      'Figures, dates and conditions match the document.',
      'Nothing important is missing, including exceptions.',
      'Each point can be found in the named section.',
    ],
  },
  translate: {
    when: 'You need a text in another language.',
    app: 'Google Docs · Ask Gemini',
    appUrl: 'https://docs.google.com/document/',
    inputs: ['A text you are allowed to use', 'Target language and reader'],
    template: 'Translation\nTerms to confirm',
    checks: [
      'Names, figures and dates are unchanged.',
      'A fluent reader has checked anything important.',
      'Legal or safety text has gone to a qualified translator.',
    ],
  },
  'job-description': {
    when: 'You are opening a role and need a clear first draft.',
    app: 'Google Docs · Ask Gemini',
    appUrl: 'https://docs.google.com/document/',
    inputs: ['Notes on the duties', 'Skills agreed with the hiring manager', 'Working pattern and location'],
    template: 'Purpose\nMain duties\nMust-have skills\nNice-to-have skills\nWorking pattern',
    checks: [
      'The hiring manager confirms every requirement.',
      'The wording does not favour or exclude a group of people.',
      'Pay, benefits and contract terms come from HR.',
    ],
  },
  priorities: {
    when: 'You have more tasks than time this week.',
    app: 'Google Docs · Ask Gemini',
    appUrl: 'https://docs.google.com/document/',
    inputs: ['Your task list with deadlines', 'Hours available', 'Who depends on each task'],
    template: 'Task\tDeadline\tWho depends on it\tPlanned day\tReason',
    checks: [
      'Deadlines match the original requests.',
      'The plan fits the hours you have.',
      'Anyone affected by a moved task knows about it.',
    ],
  },
  ideas: {
    when: 'You need more options before choosing a direction.',
    app: 'Google Docs · Ask Gemini',
    appUrl: 'https://docs.google.com/document/',
    inputs: ['The goal', 'Limits such as budget, time or rules'],
    template: 'Idea\tLow cost?\tBenefit\tRisk\tFirst small test',
    checks: [
      'Ideas respect the limits you gave.',
      'Benefits are treated as guesses until tested.',
      'The people affected have been asked.',
    ],
  },
};
const ownSteps = [
  'Open the tool with a source you are allowed to use.',
  'Fill in the blanks, then run the prompt.',
  'Check the result against the original before using it.',
];

/** Templates that need Gemini's own suggestions. All others must stay within the supplied facts. */
const openTemplates = ['formula', 'ideas'];

export function taskActivity(activity: Activity, id: string): Activity {
  const option = starts.find((item) => item.id === id)!;
  const work = activity.work;
  const email = option.query === 'email' && option.prompt;
  const prompt = option.prompt
    ? option.prompt +
      (openTemplates.includes(id)
        ? ' Do not invent facts about my company, data or commitments.'
        : ' Use only supplied information. Flag missing facts and avoid inventing commitments.')
    : work.prompt;
  const inputs = email ? ['Your notes, draft or thread', 'Audience and intended outcome'] : work.inputs;
  const steps = email
    ? [
        'Open your approved email tool and select the permitted source.',
        'Adapt the prompt to your audience and run it.',
        'Check the result against the original before using it.',
      ]
    : work.steps;
  const template =
    option.id === 'procedure'
      ? 'Purpose\nPrerequisites\nSteps\nExceptions\nFinal check'
      : option.id === 'script'
        ? 'Scene\nNarration\nTranscript'
        : option.id === 'thread'
          ? 'Decisions\nOpen questions\nNext actions\nSource messages'
          : work.template;
  return {
    ...activity,
    title: option.title,
    summary: email ? 'Prepare your email using verified details.' : ownGuides[id]?.when || work.when,
    work: {
      ...work,
      prompt,
      inputs,
      steps,
      template,
      output: option.title,
      ...(option.id === 'procedure'
        ? {
            app: 'Google Docs · Ask Gemini',
            appUrl: 'https://docs.google.com/document/',
            inputs: ['Approved process notes', 'Audience', 'Known exceptions'],
            steps: [
              'Open a Doc with the permitted notes.',
              'Run the prompt and check the order.',
              'Ask the process owner to review exceptions.',
            ],
            checks: [
              'Each step matches the source.',
              'Exceptions are clear.',
              'The owner has reviewed the procedure.',
            ],
          }
        : {}),
      ...(ownGuides[id] ? { steps: ownSteps, ...ownGuides[id] } : {}),
      variantIds: option.prompt ? [] : work.variantIds,
    },
  };
}
