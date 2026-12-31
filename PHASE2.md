# Smarter Work Phase 2

Local development continues on codex/smarter-work-2027. No remote push or deployment is included. Phase 1 source, tests and scripts were snapshotted in tmp/phase1-before-phase2.zip before these changes.

## Business workflows

Ten complete workflows are available from the main Workflows navigation, homepage cards and task discovery.

1. Weekly performance reporting
2. Meeting preparation through follow-up
3. Employee onboarding plan
4. Recruitment preparation pack
5. Invoice exception review
6. Knowledge and training package
7. Process improvement experiment
8. Management reporting pack
9. Stakeholder communications
10. Operational handover

Each includes inputs, a deliverable, Quick and Complete paths, three connected stages with tool links and copyable prompts, handoff outputs, review checkpoints, a reusable output template, fictional practice inputs and a separately revealed worked explanation. Download a text guide for reuse. Times are planning estimates. Manual alternatives cover unavailable Gemini features.

The department selector opens 14 shared collections with role-specific guidance. Everyone can explore every department. Department selection appears in the URL. Search, tool and duration filters work together.

## Before You Send

Nine review categories cover facts, numbers, email quality, commitments, assumptions, consistency, source verification, bias and confidentiality considerations. Each workflow selects a relevant category. Home and the workflow library link to the full page. Copy these review prompts into approved tools and verify the evidence yourself. The website does not analyse employee documents or verify AI output.

## Personal workspace

Pin workflows, mark them used at work, revisit the ten most recent workflows, and create, rename or remove collections. Removing a collection leaves saved content intact and has an Undo action for the current page visit. Collections can contain workflows, saved activities and saved prompt templates. Local counts describe saved items and manual usage flags. Continue where I stopped also recognises complete workflows.

Organisation data remains in browser storage under smarter-work:workspace:organisation:v1. Existing activity progress and Phase 1 prompt storage retain their keys. Backup version 3 includes progress, templates, pins, used markers, recent history and collections. Version 1 2026 backups and version 2 Phase 1 backups remain importable. Imports validate before writing and merge existing data. Failed writes trigger rollback of previously written keys. If the browser also refuses recovery writes, the app reports incomplete recovery and asks the user to keep their backup.

## Source review

Official documentation was checked on 29 December 2026. Features remain subject to plan, language and administrator availability. Company tenant execution is unverified.

- [Gemini in Google Docs](https://support.google.com/docs/answer/14206696?hl=en)
- [Gemini in Google Sheets](https://support.google.com/docs/answer/14356410?hl=en)
- [Gemini in Google Slides](https://support.google.com/docs/answer/14355071?hl=en)

The instructions use drafting, source comparison and checked calculations. They do not assume future features or automatic execution between applications. Gmail steps prepare drafts for human review and manual sending. Automation recipes remain Phase 3 work.

## Local preview and tests

Open http://127.0.0.1:3010/. This is the existing loopback preview serving the current production build. Saved data at the same local origin remains available and is separate from the live Cloudflare origin.

Build using npm run build. Start or stop the persistent preview using scripts/start-phase1-preview.ps1 and scripts/stop-phase1-preview.ps1 as documented in PHASE1.md. The helper names are retained for compatibility and operate the current build.

Run npm test, npm run build, npm run build:team-review and npm run test:browser. See output/PHASE2-VERIFICATION.md for final results.

New pages load separately to keep the homepage bundle below the build warning threshold. The original 48 activities, stable links and archived PDF workbooks remain available. No additional dependencies, backend, authentication or external analytics were introduced.
