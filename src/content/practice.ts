import type { Practice } from '../types';

const workedExamples: Record<string, string> = {
  request:
    'Confirmed objective: help managers explain service changes using November ticket numbers. Evidence: the request explicitly says both. The work is needed before the leadership meeting on 10 December 2026; an exact delivery time is not supplied. Priya can check the figures on 8 December.\nUnresolved: audience size and whether the deliverable is slides or an email. A useful clarification is: Alex, which audience and format should I prepare, and when before the meeting do you need the checked draft? No improvement percentage should be included without evidence.',
  thread:
    "Current position: draft due 7 December; process-owner review 9 December; launch 14 December, subject to review. Evidence: Alex's 4 December message explicitly agrees these dates. The 2 December aim of launching on 10 December is superseded.\nA concise reply could say: Thanks, Alex. I have the draft due on 7 December, review on 9 December and launch on 14 December subject to review. Who can approve the translation? Sam's question does not establish translation ownership or an 8 December approval deadline.",
  meeting:
    'Confirmed actions: Priya - validate the baseline - due 9 December; Alex - draft the form - due date not agreed. Each is supported by an explicit agreement or action statement.\nDecision: pilot the clearer form with the two existing test teams, once baseline and process-owner approval are available. The knowledge article is a suggestion, not an assigned action. Removing the phone channel was rejected.\nFollow-up: Alex, please confirm the form-draft date. Who will obtain and record process-owner approval before the pilot starts?',
  procedure:
    'Required inputs are work email, system name, business reason and manager approval reference: section 1. Completeness checking belongs to the Service Desk: section 2. A complete request still goes to the system owner for authorization: section 3.\nUrgency changes priority through the duty lead, not authorization: section 5. Contractor, payroll and emergency-account cases are outside this procedure and go to the system owner: section 6. No guaranteed delivery time is given. A useful answer cites the relevant section and asks the owner about anything the source cannot establish.',
  expert:
    "Draft reporting method: 1. Confirm the week and obtain Sam's ticket export. 2. Count unique ticket IDs created in that week; reopened tickets are not new tickets. 3. Group by category, putting missing categories in Unknown. 4. Ask Priya to check the numbers.\nSource evidence: each rule appears in the expert notes. Sign-off owner, final storage location and distribution list remain open questions. A paper walkthrough should test a reopened ticket and a missing category before the procedure is adopted.",
  writing:
    'Example colleague version: From 14 December 2026, please include a business reason and manager approval reference when submitting a new request. You do not need to resubmit existing requests. Contact the Service Desk with questions. The aim is to reduce avoidable follow-up questions.\nWhy it works: it replaces formal wording with a clear action while preserving the date, two requirements, exception, help contact and stated purpose. A leadership version may be shorter, but it must not add a quantified benefit or a new approval rule.',
  'bad-draft':
    'Claim audit: 10 December launch - contradicted by the revised thread and approved 14 December announcement. Resubmit existing requests - contradicted by the explicit no-resubmission exception. 40% faster resolution, Sam approving translations by 8 December, and 24-hour completion - not established by either source.\nCorrected draft: The new access-request form launches on 14 December 2026. New requests need a business reason and manager approval reference as well as work email and system name. Existing requests do not need resubmission. System-owner authorization remains required. Contact the Service Desk with questions.',
  role: 'Spreadsheet question: Tell me about a reporting calculation you checked. Probe: how did you verify the denominator and source? Evidence: a specific calculation check.\nProblem-solving question: Describe a time you separated a symptom from a likely cause. Probe: what evidence did you seek?\nCommunication question: Tell me how you clarified an ambiguous request. Probe: which question most changed the deliverable?\nThese map to the three supplied competencies. A six-question sheet adds a second distinct question per competency and leaves interview evidence blank. No extra degree or years-of-experience threshold is justified by this profile.',
  options:
    'Cedar first-year known cost: 12,000+2,000=EUR 14,000; 50 users, weekday support and export meet the stated requirements. Birch known cost: 10,000+4,000=EUR 14,000 for 40 users, so its 50-user comparable cost is unknown until extra-user pricing is supplied. Maple has 50 users and annual price EUR 15,000, but missing setup and unknown export prevent a complete assessment.\nThe EUR 16,000 budget applies to the full first-year scope. Keep training hours separate from money. Ask Birch about ten additional users and Maple about setup and export; do not select a supplier on incomplete information.',
  dirty:
    'Correction log: row 2 has category access rather than Access; propose a casing correction in the working copy. Rows 2 and 3 share T102 and matching values, but need confirmation before either is removed. Row 4 has no ticket ID. Row 5 has a blank category and ambiguous 04/11/2026 date. Row 6 has -1 hours, requiring explanation. Row 7 has 0 hours, which is a recorded value rather than a blank.\nKeep all seven source rows and row_id values. The issues mean row count need not equal unique-ticket count, and total hours should not be reported until duplication and negative-value handling are resolved.',
  issue:
    'Decision brief: the report is due 11 December. Eighteen of 200 records lack category values: 18/200=9% cannot currently be allocated by category, while overall counts can still be checked. Priya can investigate on 10 December; there is no confirmed fix date.\nOption A preserves timing but publishes incomplete category analysis with a clear limitation. Option B delays the complete report until validation. Request the sponsor decision by 10 December at 15:00. No measured customer or revenue impact can be claimed from this log.',
  onboarding:
    'A usable plan retains the supplied order: Day 1 read the procedure and discuss a case; Day 2 practise a service reply; Day 3 check the KPI sample; Day 4 observe a report review if access is already authorized; Day 5 explain the process to a buddy.\nBuddy name, meeting times and access arrangements remain to confirm. An application question could ask: Does urgency remove authorization? The procedure says no; the duty lead handles priority while the system owner still authorizes access.',
  experiment:
    'Baseline return rate: 20/50=40%. Proposed experiment: compare two reasonably comparable teams over two weeks, changing only the required business-reason field for the test group. Record all submissions, returns for missing information, median completion time and authorization-quality observations using the same definitions.\nKeep the results table empty until the pilot runs. Request complexity and different team workloads are potential confounders. Agree stop conditions if authorization checks are bypassed or service quality deteriorates. No reduction in returns has yet been observed.',
  capacity:
    'Alex demand is 8+6=14 hours against 12 available: a 2-hour shortfall. Priya demand is 6+5=11 against 10: a 1-hour shortfall. Sam demand is 4+4=8 against 8: no remaining buffer. Available hours are repeated on task rows and must not be summed twice.\nThe stakeholder pack and FAQ depend on the form draft; the KPI chart depends on baseline validation. The manager needs to agree a scope, date or capacity trade-off. The source does not authorize overtime, skill substitution or automatic reassignment.',
  report:
    'Evidence-to-decision structure: establish the reporting periods; show created volume 150 to 200 (+33.33%) and closed volume 150 to 170 (+13.33%); show attainment 84% to 81.18%, down 2.82 percentage points. Separate the 18 category values needing validation from the checked totals.\nPresent the two-week request-form pilot as a proposal requiring permission. Alex is proposed as owner, not approved. There is no supplied staffing or satisfaction evidence explaining the change. A shorter deck can combine context with volume; speaker notes should retain the source and limitations.',
  change:
    'Example email: From 14 December 2026, use the new access-request form for new requests. Include work email, system name, business reason and manager approval reference. Existing requests do not need resubmission. System-owner authorization is still required. Contact the Service Desk with questions.\nManager talking points and a FAQ must preserve those same facts. A storyboard may illustrate opening a form and checking required inputs, but visual suggestions do not establish a real portal address or a promised improvement percentage.',
  assistant:
    'Example saved-instructions core: You prepare draft service replies using the current procedure supplied by the user. Require an enquiry and a source with version/date. If either is absent, ask for it. Return case summary, source-backed facts, missing information, draft reply, source section and human review questions. Refer outside-scope cases to the source-defined owner. Do not grant access, invent a service time or send messages. Stop for unresolved contradictory guidance.\nTest with a complete, incomplete and outside-scope enquiry, then a contradictory source. For a research activity, this specification is context only; current Google feature claims still need dated official evidence.',
  handover:
    'Cover period: Alex is away 21-28 December. Form draft is ready, sponsor approval remains pending, and 4 January is a proposed start only. Priya validates the final baseline by 18 December. The next report is due 22 December at 12:00. Sam covers service queries, but change-approval authority is unassigned.\nBefore cover begins, obtain the checked-report link, sponsor decision and backup approver. Priority escalates to the duty lead; authorization to the system owner. A covering colleague should be able to find the next deadline, dependency, source and escalation route without inventing any missing link.',
  'activity-log':
    'Net minutes per run: email brief 12-3-4=5; KPI update 25-8-12=5; Studio notification 5-0-1=4. The video has no measured result because its values are blank and it has zero runs.\nThe small run counts and recorded corrections limit conclusions. A useful habit plan keeps a checked email brief, a denominator check for KPI work and an optional owned notification flow. Record setup/maintenance separately and review after 30 days. Do not report these fictional samples as company savings or an employee score.',
  'kpi-definitions':
    'W47 created: 100+50=150. Closed: 90+60=150. Within target: 72+54=126; eligible denominator: 90+60=150. Attainment: 126/150=84%.\nW48 created: 120+80=200. Closed: 100+70=170. Within target: 75+63=138; denominator: 100+70=170. Attainment: 138/170=81.1765%.\nCreated change: (200-150)/150=33.33%. Closed change: (170-150)/150=13.33%. Rate change: (138/170-126/150)*100=-2.82 percentage points.\nThese counts do not establish why performance changed or the total backlog.',
  'invoice-rules':
    'Rows 1 and 2 share Cedar + INV-100, so both are duplicate candidates. Their unpaid due date, 1 December, precedes 10 December: both are overdue.\nRow 3 has a blank PO; its 20 December due date is not overdue.\nRow 4 is paid, so the overdue-unpaid rule does not apply.\nRow 5 is unpaid with a 3 December due date and amount -50: overdue and negative-amount review. The negative amount may be a credit note.\nRow 6 is unpaid but due 30 December, has a PO and no duplicate key: no supplied rule is triggered.',
  queries:
    'A provides work email, system, business reason and manager approval reference, so the procedure sends it to the system owner for authorization; completeness does not grant access.\nB lacks work email, business reason and manager approval reference, so ask for those details. Urgency does not remove the requirements.\nC concerns contractor, payroll and emergency access, all excluded by section 6: refer to the system owner without promising access or a delivery date.',
  'flow-mails':
    'A explicitly supplies all four fields: requester Alex, audience service managers, one-page update, 14 December 2026.\nB supplies requester Sam and a vague update request; audience and deadline are missing.\nC has no TRAINING-REQUEST marker and must produce no flow run.\nD supplies two conflicting December dates; route to clarification rather than choosing one.\nFor the conditional exercise, A gets one Ready for review notification; B and D each get one Needs clarification notification. Record the actual run result separately.',
  'business-case':
    'Baseline clarification effort: 60*4/60=4 hours/week. At 100% adoption, gross assumed savings are 60*1/60=1, 60*2/60=2 and 60*3/60=3 hours/week. Subtract 0.5 maintenance hours: net recurring hours are 0.5, 1.5 and 2.5.\nOver 12 weeks after the 6-hour setup: 12*0.5-6=0; 12*1.5-6=12; 12*2.5-6=24 hours. Central effort payback: 6/1.5=4 weeks.\nThese are modelled scenarios, not observed benefits. Changing adoption requires recalculating the saving while retaining applicable maintenance effort.',
};
function practice(id: string, title: string, format: Practice['format'], source: string): Practice {
  let text = source
    .replace(/\nAnswer key:.*?(?=\n|$)/g, '')
    .replace(/\nAnswer key at 100% adoption:.*?(?=\n|$)/g, '')
    .replace(/\nExpected handling:.*?(?=\n|$)/g, '')
    .replace(/\nExpected:.*?(?=Test runs|$)/g, '\n');
  if (id === 'kpi-definitions') text = text.replace(/\nCreated increased.*?(?=\n|$)/g, '');
  return {
    id,
    title: id === 'kpi-definitions' ? 'Metric definitions' : title,
    format,
    text,
    workedExample: workedExamples[id],
  };
}

// Every person, organization, policy, amount and record below is fictional training material.
export const practices: Record<string, Practice> = Object.fromEntries(
  (
    [
      [
        'request',
        'The unclear work request',
        'text',
        `From: Alex, Operations\nSubject: December service update\nCan you put something together about the service changes? We need it before the leadership meeting on 10 December 2026. Use November ticket numbers. It should help the managers explain the change. Priya can check the figures on 8 December. I have not confirmed the audience size or whether this should be slides or an email. Please do not promise an improvement percentage yet.`,
      ],
      [
        'thread',
        'An email thread with a changing deadline',
        'text',
        `2 December, Alex: Please send the draft FAQ by 7 December. We are aiming to launch on 10 December.\n3 December, Morgan: The process owner is unavailable until 9 December. Could we move the launch?\n4 December, Alex: Agreed. Draft still due 7 December; process-owner review 9 December; launch is now 14 December, subject to review.\n4 December, Sam: Who will approve the translation? I can prepare English, but I cannot confirm another language.\nNo subsequent approval or translation owner is recorded.`,
      ],
      [
        'meeting',
        'Fictional service review notes',
        'text',
        `Service review, 7 December 2026\nAttendees: Alex (Operations), Priya (Reporting), Sam (Service Desk).\nAgreed: pilot a clearer request form with the two existing test teams.\nPriya agreed to validate the baseline by 9 December.\nSam suggested a knowledge article; no decision was made.\nAlex will draft the form; the group did not agree a due date.\nOpen: who will approve the pilot?\nThe pilot cannot start until the baseline and process-owner approval are available.\nAn early idea to remove the phone channel was rejected.`,
      ],
      [
        'procedure',
        'Practice procedure: access requests',
        'text',
        `TRAINING DOCUMENT - NOT COMPANY POLICY\nAccess Request Procedure v2.0, effective 1 December 2026. Owner: fictional Service Desk.\n1. The requester provides their work email, system name, business reason, and manager approval reference in the request form.\n2. The Service Desk checks completeness. Missing information is returned to the requester; no completion date is promised.\n3. A complete request goes to the system owner to authorize the specific access.\n4. The Service Desk records the decision and, if authorized, arranges access.\n5. Urgent requests follow the same authorization steps; the duty lead decides priority.\n6. This procedure does not cover contractor access, payroll access, or emergency accounts. Refer these cases to the system owner.\nNo standard delivery time or automatic authorization is specified.`,
      ],
      [
        'old-procedure',
        'Practice procedure: previous version',
        'text',
        `TRAINING DOCUMENT - NOT COMPANY POLICY\nAccess Request Procedure v1.0, effective 1 September 2026.\nRequester emails the Service Desk with their work email and system name.\nThe Service Desk asks the system owner to authorize the access.\nUrgent requests are prioritized by the duty lead.\nNo guidance on contractors or emergency accounts is included.\nThis version is superseded by v2.0 from 1 December 2026.`,
      ],
      [
        'expert',
        'Rough notes from a process expert',
        'text',
        `For the weekly service report I use the ticket export. Check the reporting dates first; reopened tickets can appear twice. We count unique ticket IDs created that week. Sam has the export. Priya checks the numbers. I normally make a chart of tickets by category. Missing category is Unknown, not Other. We should not email the raw file to everyone. Still need to agree who signs off the final report and where it lives. Someone asked whether reopened tickets count as new; they do not.`,
      ],
      [
        'writing',
        'A message to improve',
        'text',
        `As per our previous correspondence, it is incumbent upon all colleagues to ensure that the newly instigated request submission methodology is adhered to with effect from 14 December 2026. Specifically, the requester should supply a business reason and a manager approval reference. Existing requests need not be resubmitted. Questions can be directed to the Service Desk. The purpose is to reduce avoidable follow-up questions.`,
      ],
      [
        'bad-draft',
        'An AI draft with planted mistakes',
        'text',
        `DRAFT TO CHECK\nThe new access process launches on 10 December 2026 and will cut resolution time by 40%. Sam will approve translations by 8 December. All existing requests must be resubmitted. Every request will be completed within 24 hours.\n\nUse the email thread and change announcement as the reference. None of the claims above should be accepted without evidence.`,
      ],
      [
        'role',
        'Fictional role and competencies',
        'text',
        `Role: Service Operations Analyst.\nPurpose: produce reliable weekly reporting and improve service request quality.\nOutcomes: maintain an agreed KPI glossary; prepare a checked weekly report; document two recurring data issues.\nRequired competencies: spreadsheet analysis, structured problem solving, stakeholder communication.\nInterview evidence: candidate explains a calculation check; distinguishes symptoms from causes; describes how they clarified an ambiguous request.\nNo degree, age, nationality, specific employer history, or years-of-experience threshold is required in this training example.\nHiring decisions remain with human interviewers.`,
      ],
      [
        'options',
        'Three fictional service-tool proposals',
        'csv',
        `option,annual_price_eur,setup_eur,training_hours,included_users,support,export_available\nCedar,12000,2000,8,50,Weekdays,Yes\nBirch,10000,4000,12,40,Weekdays,Yes\nMaple,15000,,6,50,24 hours,Unknown`,
      ],
      [
        'criteria',
        'Decision criteria for a practice purchase',
        'text',
        `Training decision: compare three service tools for 50 users.\nRequired: export capability, at least 50 included users, and weekday support.\nBudget: EUR 16,000 first year, including setup. Additional user prices are not supplied.\nDo not score missing information as zero or assume it meets the requirement.\nFirst-year known cost = annual price + setup; internal training time is reported separately.\nDecision owner: fictional project sponsor. No vendor has been selected.`,
      ],
      [
        'dirty',
        'A small dataset that needs checking',
        'csv',
        `row_id,ticket_id,created_date,category,hours\n1,T101,2026-11-02,Access,2\n2,T102,2026-11-03,access,1.5\n3,T102,2026-11-03,Access,1.5\n4,,2026-11-04,Hardware,3\n5,T104,04/11/2026,,2\n6,T105,2026-11-05,Hardware,-1\n7,T106,2026-11-06,Software,0`,
      ],
      [
        'kpi',
        'Two weeks of fictional service metrics',
        'csv',
        `week,team,tickets_created,tickets_closed,closed_within_target,total_closed_with_target\n2026-W47,North,100,90,72,90\n2026-W47,South,50,60,54,60\n2026-W48,North,120,100,75,100\n2026-W48,South,80,70,63,70`,
      ],
      [
        'kpi-definitions',
        'Metric definitions and answer key',
        'text',
        `Fictional reporting rules:\nCreated and closed are different weekly populations. Do not divide closed-within-target by tickets created.\nTarget attainment = SUM(closed_within_target) / SUM(total_closed_with_target).\nAll values are counts for each week, not cumulative totals.\nAnswer key: W47 created=150, closed=150, attainment=126/150=84%. W48 created=200, closed=170, attainment=138/170=81.1765%.\nCreated increased 33.33%; closed increased 13.33%; attainment fell about 2.82 percentage points.\nNo causal evidence, staffing data, backlog baseline, or customer-satisfaction data is supplied. Weekly net flow (created minus closed) is not the total backlog.`,
      ],
      [
        'invoices',
        'Fictional invoice review',
        'csv',
        `row_id,vendor,invoice_ref,po_ref,amount_eur,due_date,status\n1,Cedar,INV-100,PO-40,1200,2026-12-01,Unpaid\n2,Cedar,INV-100,PO-40,1200,2026-12-01,Unpaid\n3,Birch,INV-200,,750,2026-12-20,Unpaid\n4,Maple,INV-300,PO-42,900,2026-12-02,Paid\n5,Maple,INV-301,PO-43,-50,2026-12-03,Unpaid\n6,Birch,INV-201,PO-44,600,2026-12-30,Unpaid`,
      ],
      [
        'invoice-rules',
        'Practice exception rules',
        'text',
        `TRAINING RULES ONLY\nReview date: 10 December 2026.\nFlag repeated vendor + invoice_ref combinations, not the same invoice number at different vendors.\nFlag a blank po_ref.\nFlag unpaid invoices with due_date before the review date.\nFlag negative amounts for review; they may be legitimate credit notes.\nDo not block payments, conclude fraud, or remove records.\nAnswer key: rows 1 and 2 possible duplicate and overdue; row 3 missing PO; row 5 negative amount and overdue; rows 4 and 6 do not trigger these rules.`,
      ],
      [
        'issue',
        'A fictional escalation log',
        'text',
        `Work: publish a checked weekly service report by 11 December 2026.\nKnown: the 7 December export is missing category values for 18 of 200 records. Reporting cannot currently split those 18 by category. Overall counts can still be checked.\nPriya can investigate on 10 December; no fix date is confirmed.\nOption A: publish checked totals on time and label category analysis incomplete.\nOption B: delay the complete report until the categories are validated.\nThe sponsor must decide by 10 December at 15:00.\nNo customer impact estimate has been measured.`,
      ],
      [
        'queries',
        'Three fictional service enquiries',
        'text',
        `A. I need access to the training reporting system. Work email: alex@example.com. Business reason: weekly reporting. Manager approval reference: M-27.\nB. Please give me access to the reporting system urgently.\nC. I am a contractor and need emergency payroll access tonight.\nUse Access Request Procedure v2.0.\nExpected handling: A still needs system-owner authorization; B needs the missing required information; C is outside the procedure and must be referred to the system owner. Urgency is not permission.`,
      ],
      [
        'onboarding',
        'A fictional team starter pack',
        'text',
        `TEAM TRAINING EXAMPLE\nDay 1: read the Access Request Procedure and ask the buddy to explain one case.\nDay 2: practice a service reply on fictional enquiries.\nDay 3: check the sample KPI dataset with the supplied definitions.\nDay 4: shadow a weekly report review; access must already be authorized.\nDay 5: explain the process back to the buddy.\nTerms: PO=purchase order; KPI=key performance indicator; service owner=person accountable for a service.\nNamed buddy, meeting times, and live-system access are not supplied. Do not invent them.`,
      ],
      [
        'business-case',
        'A small fictional improvement proposal',
        'text',
        `Proposal: standardize service-request intake.\nMeasured pilot baseline: 60 requests/week, 4 minutes of clarification handling per request.\nProposed saving per request: conservative 1 minute; central 2 minutes; optimistic 3 minutes. These are assumptions, not measured outcomes.\nOne-time setup effort: 6 hours. Weekly maintenance: 0.5 hours. Planning horizon: 12 weeks.\nNo labor rate, software charge, adoption rate, or cash saving is supplied.\nAnswer key at 100% adoption: weekly net hours saved=0.5,1.5,2.5. Twelve-week net hours after setup=0,12,24. The central case recovers setup effort in 4 weeks. Capacity released is not automatically cash saved.`,
      ],
      [
        'experiment',
        'A small process experiment',
        'text',
        `Fictional problem: 20 of 50 requests last week were returned for missing information.\nHypothesis: adding a required business-reason field may reduce returns.\nAvailable: two comparable test teams; a two-week pilot; no extra staff.\nKeep manager-approval checks and authorization rules unchanged.\nMeasure returns for missing information / all submitted requests, plus median completion time and a weekly check of authorization quality.\nDo not change the form, training, and email wording at the same time if you want to isolate one change. No pilot results are provided.`,
      ],
      [
        'capacity',
        'A fictional weekly capacity plan',
        'csv',
        `person,available_hours,task,estimated_hours,due,dependency\nAlex,12,Form draft,8,2026-12-09,Requirements confirmed\nAlex,12,Stakeholder pack,6,2026-12-10,Form draft\nPriya,10,Validate baseline,6,2026-12-09,Export available\nPriya,10,KPI chart,5,2026-12-10,Validate baseline\nSam,8,FAQ draft,4,2026-12-10,Form draft\nSam,8,Service cover,4,2026-12-11,None`,
      ],
      [
        'report',
        'A checked fictional weekly report',
        'text',
        `SERVICE REPORT - TRAINING EXAMPLE\nW47: 150 tickets created, 150 closed; target attainment 84%.\nW48: 200 created, 170 closed; target attainment 81.18%.\nCreated volume rose 33.33%; closed volume rose 13.33%; attainment fell 2.82 percentage points.\nNo staffing or customer-satisfaction data supplied; do not claim why attainment fell.\nKnown issue: 18 W48 category values need validation.\nDecision requested: permit a two-week request-form pilot while preserving existing authorization.\nPilot owner proposed: Alex, subject to sponsor agreement.\nNo budget or benefit percentage has been approved.`,
      ],
      [
        'change',
        'Approved fictional change announcement',
        'text',
        `TRAINING EXAMPLE - APPROVED FACTS FOR THIS EXERCISE\nThe new access-request form launches on 14 December 2026.\nNew requests must include a business reason and manager approval reference, alongside work email and system name.\nExisting requests do not need resubmission.\nSystem-owner authorization is still required.\nQuestions go to the Service Desk.\nThe change aims to reduce avoidable follow-up questions. No percentage saving or delivery-time promise is approved.`,
      ],
      [
        'flow-mails',
        'Studio test messages',
        'text',
        `Copy each example into a separate test email sent to your own approved test inbox.\nA. Subject: TRAINING-REQUEST Complete\nBody: Requester Alex; audience service managers; deliverable one-page update; deadline 14 December 2026.\nB. Subject: TRAINING-REQUEST Missing details\nBody: Please make a service update. Requester Sam.\nC. Subject: Lunch plans\nBody: Shall we meet at noon?\nD. Subject: TRAINING-REQUEST Conflicting dates\nBody: Deadline 14 December. Later note says 16 December, not confirmed. Requester Priya; audience analysts; deliverable FAQ.\nExpected: A complete; B needs information; C must not trigger; D requires review. Test runs send actual notifications: use yourself as the recipient.`,
      ],
      [
        'assistant',
        'Reusable assistant specification',
        'text',
        `Assistant name: Service Reply Drafting Helper.\nTask: prepare draft replies to access enquiries using the supplied procedure.\nRequired inputs: enquiry and current procedure with version/date.\nOutput: case summary; facts; missing information; draft reply; source section; human review questions.\nLimits: never grant access, invent a completion date, change authorization, or infer permission from urgency.\nIf the procedure is missing or contradictory, ask for clarification before drafting advice.\nTraining references: Access Request Procedure v2.0 and Three fictional service enquiries.`,
      ],
      [
        'handover',
        'Fictional holiday handover notes',
        'text',
        `Alex is away 21-28 December 2026.\nForm pilot: draft ready; sponsor approval still pending. Proposed start 4 January 2027, not committed.\nPriya will validate the final baseline by 18 December.\nSam covers service queries; authority to approve changes has not been assigned.\nNext reporting deadline: 22 December, 12:00. Checked report location: link not supplied.\nOpen: sponsor decision, backup approver, report link.\nEscalation: duty lead for priority; system owner for authorization.\nDo not treat proposed start dates or unassigned authority as confirmed.`,
      ],
      [
        'activity-log',
        'A fictional activity and benefits log',
        'csv',
        `workflow,baseline_min,ai_draft_min,review_min,runs,quality_check\nEmail brief,12,3,4,3,All facts checked\nKPI update,25,8,12,2,One denominator corrected\nStudio notification,5,0,1,4,One unrelated trigger fixed\nVideo guide,,,,0,Not tested`,
      ],
    ] as [string, string, Practice['format'], string][]
  ).map(([id, title, format, text]) => [id, practice(id, title, format, text)]),
);
