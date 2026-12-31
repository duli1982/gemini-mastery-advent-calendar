import type { Activity } from '../types'

export const journeys = [
  { title: 'Write an email', query: 'email', question: 'What kind of email do you need?', options: [
    ['write', 'Write a new email', 4, 'Draft a new email for [recipient] about [topic]. State the purpose first, then the confirmed facts and the requested next action. Use only my supplied notes.'],
    ['reply', 'Reply to an email', 4],
    ['improve', 'Improve an existing email', 4, 'Edit my draft for clarity and tone. Keep the meaning, dates and commitments intact. Return the revised email and flag any ambiguity.'],
    ['thread', 'Summarise an email thread', 4, 'Summarise the supplied thread. Separate confirmed decisions, outstanding questions and next actions. Cite the message supporting each commitment.'],
    ['follow-up', 'Follow up on an outstanding request', 4, 'Draft a courteous follow-up using the original request and subsequent messages. Identify what is outstanding and ask for an update.'],
  ] },
  { title: 'Analyse data', query: 'analyse data', question: 'What do you need to check?', options: [
    ['data', 'Check a spreadsheet', 8], ['performance', 'Explain a performance change', 10], ['exceptions', 'Review invoice exceptions', 19],
  ] },
  { title: 'Prepare a meeting', query: 'meeting preparation', question: 'What do you need for the meeting?', options: [
    ['agenda', 'Prepare an agenda and pre-read', 2], ['minutes', 'Turn notes into actions', 9], ['interview', 'Prepare interview questions', 6],
  ] },
  { title: 'Create a document', query: 'procedure', question: 'What do you want to document?', options: [
    ['brief', 'Write a one-page brief', 1], ['faq', 'Create a source-backed FAQ', 3], ['procedure', 'Document a process', 22, 'Write a clear procedure from the supplied process notes. Include purpose, prerequisites, ordered steps, exceptions and a final check.'],
  ] },
  { title: 'Make a decision', query: 'compare options', question: 'What decision do you need to make?', options: [
    ['compare', 'Compare options', 7], ['blocker', 'Escalate a blocker', 12], ['proposal', 'Assess an improvement proposal', 15],
  ] },
  { title: 'Prepare a presentation', query: 'presentation', question: 'What will you present?', options: [
    ['deck', 'Turn a report into slides', 20], ['pitch', 'Present an improvement proposal', 20, 'Create a decision presentation for the supplied proposal. Show the problem, options, costs, risks, assumptions and decision needed.'], ['update', 'Brief a team on performance', 20, 'Create a short slide deck for the team. Show the verified figures, change from baseline, possible explanations and next actions.'],
  ] },
  { title: 'Research a topic', query: 'research', question: 'What kind of research do you need?', options: [
    ['research', 'Prepare a research brief', 11], ['answer', 'Answer a question from sources', 3], ['policy', 'Check a policy', 16],
  ] },
  { title: 'Automate a task', query: 'automation', question: 'What should the automation do?', options: [
    ['incoming', 'Turn requests into a brief', 5], ['missing', 'Handle missing information', 23], ['reuse', 'Reuse a working method', 21],
  ] },
  { title: 'Create a video', query: 'video', question: 'What do you want to create?', options: [
    ['video', 'Explain a process in Google Vids', 22], ['storyboard', 'Plan a video storyboard', 22], ['script', 'Write a narration script', 22, 'Write a short narration for the supplied process. Use plain language, preserve the order and flag any missing steps. Include a transcript.'],
  ] },
] as const

export const starts = journeys.flatMap(journey => journey.options.map(([id, title, day, prompt]) =>
  ({ id, title, day, prompt, query: journey.query })))

export function taskActivity(activity: Activity, id: string): Activity {
  const option = starts.find(item => item.id === id)!
  const work = activity.work
  const email = option.query === 'email' && option.prompt
  const prompt = option.prompt ? option.prompt + ' Use only supplied information. Flag missing facts and avoid inventing commitments.' : work.prompt
  const inputs = email ? ['Your notes, draft or thread', 'Audience and intended outcome'] : work.inputs
  const steps = email ? ['Open your approved email tool and select the permitted source.', 'Adapt the prompt to your audience and run it.', 'Check the result against the original before using it.'] : work.steps
  const template = option.id === 'procedure' ? 'Purpose\nPrerequisites\nSteps\nExceptions\nFinal check' :
    option.id === 'script' ? 'Scene\nNarration\nTranscript' : option.id === 'thread' ? 'Decisions\nOpen questions\nNext actions\nSource messages' : work.template
  return {
    ...activity, title: option.title, summary: email ? 'Prepare your email using verified details.' : work.when,
    work: { ...work, prompt, inputs, steps, template, output: option.title,
      ...(option.id === 'procedure' ? {
        app: 'Google Docs · Ask Gemini', appUrl: 'https://docs.google.com/document/',
        inputs: ['Approved process notes', 'Audience', 'Known exceptions'],
        steps: ['Open a Doc with the permitted notes.', 'Run the prompt and check the order.', 'Ask the process owner to review exceptions.'],
        checks: ['Each step matches the source.', 'Exceptions are clear.', 'The owner has reviewed the procedure.'],
      } : {}),
      variantIds: option.prompt ? [] : work.variantIds },
  }
}
