# Phase 4 local verification

Verified on 30 December 2026 on `codex/smarter-work-2027`. Development, builds, tests and previews remained local. No remote push or deployment was performed.

## Completed results

| Check | Result |
| --- | --- |
| `npm test` | 61 passed; 0 failed or skipped; exit 0 |
| `npm run build` | TypeScript and production Vite build passed; exit 0 |
| `npm run build:team-review` | TypeScript and all-open review Vite build passed; exit 0 |
| `npm run test:browser -- --workers=2` | All 60 Chromium tests passed; exit 0 |
| `npm run workbooks:2027` | Two 50-page 2027 PDFs generated; exit 0 |
| PDF inspection | All 100 pages rendered; all 24 day headings in each book; no empty pages or characters outside checked bounds |
| PDF visual review | Ten contact sheets covering all 100 pages, plus individual contents, practice and work pages inspected |
| `git diff --check` | Passed; Git emitted its existing LF/CRLF normalization notice for identity.ts |
| Original activity content | Six original content modules unchanged against HEAD |
| Archived PDF integrity | Both archived 2026 PDF hashes match HEAD |
| Local previews | Both HTTP 200; ports 3010 and 3011 listen on 127.0.0.1 only |

Final production entry bundle: 489.52 kB before gzip. Review entry bundle: 484.27 kB before gzip. The calendar, discovery/workspace screens and PDF renderer are split into separate chunks. No new runtime package dependency was introduced for Phase 4.

## Calendar and activity checks

1. All 24 discoveries have unique stable IDs, complete prerequisites, three steps, work and practice instructions, fictional inputs, worked explanations, templates, checks, alternatives and official references. Every review discovery was opened through a direct route and its separate worked explanation revealed. No page errors were recorded in that journey.
2. Before December 2027 the normal build locks the new doors, including requests carrying `openAll`. Day N opens at local midnight on December N. The full books remain locked on December 23 and become available on December 24. Doors stay open in 2028. Unit date checks cover UTC, Europe/Budapest, America/New_York and Asia/Tokyo; browser checks use Europe/Budapest.
3. Midnight updates access without a reload. Daily dismissal expires on the next local date. Snoozing survives navigation and resets on reload. Daily 2027 reminders do not repeat in December 2028. The festive appearance applies during December 2027 in the normal build; the review intentionally shows it at any date.
4. Both review PDF downloads produce a PDF with the correct 2027 filename. Downloaded work job aids exclude fictional exercise inputs and worked explanations. Prompt customisation supports saving a 2027 source, and Open source activity returns to that discovery.
5. Backup version 5 restores original and 2027 flags independently, together with a customised 2027 prompt and a personal collection referencing a saved 2027 discovery. Old versions 1–4 remain importable. Invalid references and malformed flags are rejected. A simulated write failure rolls back without clearing earlier progress.
6. Blocked storage reports a save failure without pretending success. Blocked clipboard access exposes manually selectable text. Automated WCAG A/AA checks pass for the new calendar, practice view and expanded work prompt builder; the calendar and activities fit 320px and 390px widths. Existing keyboard, navigation, accessibility, search, archive, workspace, community and download regressions continue to pass.

## PDF checks

The Practice Workbook has 50 pages and 71,869 extracted characters. The Workplace Guide has 50 pages and 63,411 extracted characters. Text extraction confirms page content and every day heading. pdfplumber checks character bounds; Poppler renders all pages. Visual inspection found no remaining clipped text or overlap. The contents were changed to two columns to remove an otherwise nearly empty spill page. Practice exercises and worked explanations occupy separate pages; both books include room for notes.

Both PDFs were generated from the same content and jsPDF rendering module used by the app. Existing 2026 PDFs were not regenerated. Their Git blob hashes remain:

- Business: `b62afdb25180571e19676a03f0af08a330d09ce4`
- Guided: `a7e619ebef6a7d38beb26d2fec4d6ac2ea9b09ff`

Inspection data and contact sheets are under ignored `output/qa/advent-2027`; page images are under ignored `tmp/pdfs/advent-2027`. Missing Python inspection dependencies were installed into ignored `tmp/pdf-deps`, separate from the application dependencies.

## Corrections and reruns

The first full run passed 59 of 60 browser tests. The new calendar's small heading inherited a low-contrast color against navy; an explicit accessible color fixed it. The next run passed all Phase 4 tests but two older multi-step tests exceeded their 30-second limits while four workers were running. No failing assertion was reported in those two tests. The final complete run used two workers, retained the existing test time limits, and passed all 60 tests in 2.3 minutes. Both previously timed-out tests passed in that final run.

The global review banner and How to use guide were updated to explain both editions rather than describe only the old December 2026 calendar. Both bundles were rebuilt after the final copy changes, and the final full browser run used those bundles.

## Visible working preview

The in-app browser was exercised through the all-open calendar, spreadsheet discovery, independently revealed worked explanation and expanded work prompt customisation. No error-level console entries were observed. The normal preview was also inspected: all 24 new doors were locked and both new books were disabled on the current local date, while the original 2026 business calendar remained open.

The browser was returned to [the all-open 2027 calendar](http://127.0.0.1:3011/?view=advent&edition=2027), showing 24 available discoveries and a clear review label. This tab is retained as the working preview.

The normal date-based preview remains [on port 3010](http://127.0.0.1:3010/?view=advent&edition=2027). Each port has its own browser-local saves. Use a workspace backup to transfer them intentionally. Start/stop instructions are in [PHASE4.md](../PHASE4.md).

## Evidence and limits

Logs remain in ignored `tmp/phase4-core.log`, `tmp/phase4-build.log`, `tmp/phase4-review-build.log`, `tmp/phase4-browser-verified.log`, `tmp/phase4-workbooks.log` and `tmp/phase4-pdf-qa.log`. Earlier unsuccessful runs remain in `tmp/phase4-browser.log` and `tmp/phase4-browser-final.log`. The pre-change snapshot is `tmp/phase3-before-phase4.zip`.

Official documentation was checked on 30 December 2026. These exercises have not been executed in a company tenant, and no employee pilot or productivity benefit is claimed. Feature access, actual Google tool execution, physical devices, other browser engines and screen-reader operation remain unverified. Community contributions remain local and unsubmitted. The site has not been deployed or pushed remotely.
