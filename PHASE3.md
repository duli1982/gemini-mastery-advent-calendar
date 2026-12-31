# Smarter Work Phase 3

Phase 3 continues on the local codex/smarter-work-2027 branch. Source, tests and scripts from Phase 2 were snapshotted in tmp/phase2-before-phase3.zip. No deployment or remote push is included.

## Learning Academy

The Learn destination now offers twelve monthly themes with four curated activity placements per month. These reuse the existing 2026 library, with some activities returning in another theme. Existing tried flags drive the monthly progress count. Every theme links to a complete work workflow and the review prompts.

All monthly themes can be explored at any time. December includes year-end practice and states that the new 2027 Advent campaign belongs to Phase 4. No new seasonal activities or unlock dates are fabricated. The full 48-activity library and original links remain available.

## Automation Hub

Ten recipes cover request briefs, missing information, daily inbox summaries, meeting follow-up preparation, report reminders, request categories, document review reminders, action digests, escalation preparation and source-edit notifications.

Every recipe includes documented starters, required inputs, setup and variable guidance, private training output, three fictional test cases with separately revealed expected outcomes, human review, disabling instructions, official sources and a manual alternative. Download a recipe guide or save it in My Workspace.

The website does not create, connect to or run Studio flows. Recipe examples are test plans. They are documentation-checked and remain unverified in the company tenant. Studio test runs perform real actions. Starter inclusion and exclusion require their own controlled checks. A manual step test alone does not establish starter coverage.

Human approval means reviewing a private draft and taking a separate manual action. These recipes do not install a business approval system. Some Studio permissions or steps may require administrator-controlled approval independently. The manual starter is treated as potentially beta-only. The recipes use documented email, schedule, meeting or file-edit starters instead.

## Local community preparation

The user explicitly chose to keep contributions local. There is no external Form URL, submission endpoint or publication action.

The draft builder captures task, deliverable, departments, tools, inputs, steps, checks, fallback, public references and actual test limitations. Save, reopen, copy or download drafts. Saved drafts appear in My Workspace. Removal supports Undo during the current page visit. Drafts are always labelled local and unsubmitted. Editorial review guidance explains the evidence needed before any future publication or Reviewed or Tested in Workspace label.

Save before leaving the editor. Unsaved fields are not included in workspace backups. Avoid business records and personal details in contribution drafts.

## Employee pilot and troubleshooting

The pilot page provides a proposed volunteer protocol and a blank CSV observation sheet. It covers discovery, feature availability, total task effort, review, corrections, maintenance, quality, stopping criteria and next-day repeatability. Troubleshooting addresses unavailable features, incorrect output, missed starters, literal variable placeholders, unexpected notifications and browser-local saves.

No employee pilot has been conducted by this website. Actual observations should be recorded through the approved company process. No savings or company ROI is claimed.

## Compatibility and backup

The new learning key is smarter-work:learning:v1. It stores saved recipe IDs and local contribution drafts. Existing progress, prompts and workflow organisation retain their previous keys. Backup version 4 includes the new learning data. Versions 1, 2 and 3 remain importable.

Imports validate every section before writing. Recipe saves merge and drafts merge by stable ID, retaining the newer version. Failed writes trigger rollback, including the learning section. The existing recovery warning remains if the browser also refuses recovery writes. Continue where I stopped now recognises saved recipe routes as well as activities and workflows.

## Source review

Official Google sources were checked on 29 December 2026. Plans, administrator settings and available steps still need company-account validation.

- [Studio starters and steps](https://support.google.com/workspace-studio/table/17176961?hl=en)
- [Create a first flow](https://support.google.com/a/users/answer/16430397?hl=en)
- [Variables](https://support.google.com/workspace-studio/answer/16448468?hl=en)
- [Conditional steps](https://support.google.com/workspace-studio/answer/16431010?hl=en)
- [Test runs](https://support.google.com/workspace-studio/answer/16663517?hl=en)
- [Manage and turn off flows](https://support.google.com/workspace-studio/answer/16766368?hl=en)

## Local preview

Open http://127.0.0.1:3010/. The existing preview serves the current production build on loopback. Existing saves on that origin remain available and separate from the live Cloudflare site.

Use npm run build to rebuild. The start and stop helpers retain their Phase 1 filenames and operate the current build. See PHASE1.md for their commands. Run npm test, npm run build, npm run build:team-review and npm run test:browser for verification. Results are recorded in output/PHASE3-VERIFICATION.md.
