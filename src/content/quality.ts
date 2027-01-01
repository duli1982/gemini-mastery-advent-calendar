export const qualityChecks = [
  {
    id: 'facts',
    title: 'Factual accuracy',
    question: 'Can each factual claim be traced to a permitted source?',
    prompt:
      'Compare [draft] with [source material]. List material claims, supporting passages and contradictions in one table. Mark unsupported claims explicitly. Return suggested corrections separately. Do not invent citations. Label anything you check against knowledge outside the source, such as the weekday of a date.',
  },
  {
    id: 'numbers',
    title: 'Numerical accuracy',
    question: 'Can I reproduce every calculation and comparison?',
    prompt:
      'Review [draft figures] against [original data and definitions]. Show numerators, denominators, formulas, units, periods and rounding. Separate percentage changes from percentage points. Return a reconciliation table and calculations I can check independently.',
  },
  {
    id: 'email',
    title: 'Email quality',
    question: 'Does the reader know the purpose, context and next action?',
    prompt:
      'Review [draft email] for [audience] against [approved facts]. Identify unclear purpose, tone issues and missing next actions. Preserve conditions and uncertainty. Suggest a concise revision and list facts and recipients to verify.',
  },
  {
    id: 'commitments',
    title: 'Unsupported commitments',
    question: 'Are the owner, date and promise explicitly confirmed?',
    prompt:
      'Compare [draft] with [confirmed agreements]. Extract promises, owners, dates and obligations. Classify them as confirmed, proposed or unsupported and cite the supporting agreement. Do not turn a suggestion into a commitment.',
  },
  {
    id: 'assumptions',
    title: 'Decision assumptions',
    question: 'Which assumptions could change the decision?',
    prompt:
      'Challenge [decision brief] using [source evidence and constraints]. Separate facts, assumptions and value judgements. Identify a credible alternative, evidence against the recommendation, missing comparisons and conditions that would change the decision. Avoid claiming benefits without evidence.',
  },
  {
    id: 'consistency',
    title: 'Document consistency',
    question: 'Do the versions agree on names, dates, terms and instructions?',
    prompt:
      'Compare [draft sections or versions]. Check names, dates, definitions, figures, steps and terminology. Return location, conflicting passages, impact and proposed corrections. Keep unresolved contradictions visible until the owner confirms the correct version.',
  },
  {
    id: 'sources',
    title: 'Source verification',
    question: 'Have I opened the original evidence and checked its date and scope?',
    prompt:
      'Review [draft] using [supplied sources]. Match claims to titles and passages. Flag missing evidence, old dates, scope mismatches and quotations that do not support the claim. Do not invent links or imply unavailable sources have been checked. Give me an original-source checklist.',
  },
  {
    id: 'bias',
    title: 'Bias and fairness',
    question: 'Is the language relevant, consistent and supported by evidence?',
    prompt:
      'Review [draft] against [approved task criteria]. Identify stereotypes, irrelevant personal assumptions, unsupported generalisations and inconsistent treatment. Explain concerns using the text and suggest neutral wording. Keep consequential decisions with the responsible human reviewer.',
  },
  {
    id: 'confidentiality',
    title: 'Confidentiality considerations',
    question: 'Is the information appropriate for this tool, audience and channel?',
    prompt:
      'Using [applicable approved handling guidance], review [draft] for unnecessary personal or confidential details, unintended recipients and audience mismatch. Identify questions for the information owner. Do not invent company policy or declare compliance. I will verify permissions and recipients before use.',
  },
];
