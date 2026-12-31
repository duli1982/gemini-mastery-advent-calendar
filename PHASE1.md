# Smarter Work Phase 1

Local development branch `codex/smarter-work-2027`, based on `origin/main` at c8aaef9. No remote push or deployment is part of this phase.

## Delivered

- Year-round homepage with nine task shortcuts, task search, continuation and saved activities.
- Four main destinations covering Home, Workflows, Learn and My Workspace. The 2026 Advent Calendar remains available in Learn and on Home.
- Search ranks title and metadata matches and recognises data analysis requests. Filters and searches continue to respect historical date gates.
- Prompt builder integrated with workplace guides and department variations. Audience, tone, output format and objective appear first. Language and requirements are additional options. Preview and copy the result, open the existing Google app link, review the workflow checks, and save a personal template.
- Saved templates include copy, source activity, removal and clipboard fallback. Save failures preserve form entries and display feedback. Up to 100 templates can be stored in this browser.
- Version 2 workspace backups include saved prompt templates and legacy progress. Version 1 2026 backups remain importable. Imports validate before merging, preserve existing progress flags and retain the newer version of matching templates.
- Separate edition configuration, campaign availability and storage-key helpers. The 2027 campaign is registered as unpublished. No new seasonal activities are published in Phase 1.
- The welcome guide is available on demand through How to use. It no longer interrupts task links.

## Preview

Run `npm run build`, then `powershell -ExecutionPolicy Bypass -File scripts/start-phase1-preview.ps1` from this directory. Open http://127.0.0.1:3010/. The hidden server binds only to loopback and serves the production build. It remains available while its Node process is running.

Stop this preview with `powershell -ExecutionPolicy Bypass -File scripts/stop-phase1-preview.ps1`. The helper checks the recorded process identity before stopping it.

Try Home > Write an email > Email That Moves Work Forward > Customise this prompt. Set general preferences, save a template, then open My Workspace. Business data should be added inside approved Google tools. Saved prompts and progress belong to this browser origin. Export before clearing browser storage. Preview progress is separate from the live Cloudflare origin.

## Compatibility

All existing activity IDs, 2026 progress keys, resume and reminder keys remain stable. Existing query links continue to resolve. Explicit `edition=2026` activity links are accepted. Unpublished edition links do not resolve to unrelated old activities. Campaign dates for 2027 are independent from 2026, whose activities stay unlocked after December 2026.

The original PDF files are unchanged. The workbook renderer retains the archived site identity and 2026 dates, even as the platform identity becomes Smarter Work. Original content and official references were retained. No company tenant validation or new Google feature claims were introduced.

## Verification

Run `npm test`, `npm run build`, `npm run build:team-review`, and `npm run test:browser`.

The browser suite uses ports 3006, 3007 and 3008. The persistent user preview uses 3010. Checks cover original dates and progress, search ranking, old links, templates, clipboard failure, storage failure, backup restoration, accessibility, keyboard use, mobile layout and workbook downloads. See output/PHASE1-VERIFICATION.md for final results.

Phase 2 workflows, department hubs, new automation recipes, monthly content and the December 2027 activities remain future work. The app supplies deterministic prompts and templates. AI execution and output review take place in the user's approved tools.
