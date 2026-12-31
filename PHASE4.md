# Smarter Work Phase 4 — local 2027 Advent edition

Phase 4 is implemented on the existing local `codex/smarter-work-2027` branch. It adds one calendar of 24 new discoveries alongside the original 48 activities. Earlier work remains in the same working tree. No remote push or deployment is included.

Source, tests, scripts and project notes from Phase 3 were saved to `tmp/phase3-before-phase4.zip` before implementation. This complements the earlier local phase snapshots. The original 2025 project and archived 2026 activity content and PDFs were preserved.

## The 24 discoveries

The calendar covers a personal AI workspace, inbox priorities, a writing assistant, difficult conversations, meeting systems, source-based knowledge, interactive training, spreadsheet diagnosis, performance investigation, management reporting, challenging recommendations, scenario comparison, a team assistant, incoming-request automation, exceptions, management digests, visual stories, captioned training video, cross-department workflows, process improvement, reliability testing, measuring total effort and quality, team sharing, and a 2028 improvement plan.

Each discovery includes prerequisites, three practical steps, a reusable work prompt, a separate fictional exercise, an independently revealed worked explanation, an output template, three human checks, an optional extension, a manual alternative and official references. Activity durations are planning estimates, not measured productivity benefits. The training video exercise uses an original silent captioned storyboard.

Practice copying includes the fictional inputs but excludes the worked explanation. Work prompts and downloadable job aids exclude fictional inputs and solutions. Work mode supports customising and saving a prompt in My Workspace. Saved 2027 discoveries can join personal collections. Workspace usage counts include the new saved and used flags alongside older selections.

Search and saved/unopened filters apply to this calendar. Home and the Learning Academy link to it; explicit links still open both 2026 archive tracks. Existing activity links retain their routes. Continue where I stopped can resume a 2027 door.

## Dates and appearance

The canonical calendar route is `?view=advent&edition=2027`; add `&door=1` through `&door=24` for a discovery. Invalid doors and cross-edition routes are rejected.

Day N opens at local midnight on December N, 2027. Open doors remain available in later years. Locked detail pages show discovery metadata and the opening date, while practice/work instructions remain out of the rendered detail. Full companion books open on 24 December 2027. This static date gate supports the learning experience; it is not confidential-content access control.

The December 2027 campaign has numbered gift illustrations and yellow seasonal accents. Outside that month, the date-based calendar uses a simpler year-round appearance. The all-open review intentionally shows the festive appearance at any date. Daily reminders use December 2027 dates only; the daily schedule does not repeat in 2028. Catch-up stays available after the campaign.

An active calendar refreshes its clock every second and on tab focus/visibility changes. Dismiss for today expires at local midnight. Remind me next visit survives navigation during the current visit and resets on reload. These are browser-local in-app reminders. No email, push service or scheduled announcement was added.

## Progress and compatibility

New IDs are `advent-2027-01` through `advent-2027-24`. Independent opened, tried, saved and used-at-work flags are stored under `smarter-work:2027:advent`. Reminder preferences use `smarter-work:2027:reminders`. Original 2026 storage keys and IDs retain their meaning.

Workspace backup version 5 includes the new campaign progress alongside the original progress, saved prompt templates, workflow organisation, saved recipes and local contribution drafts. Versions 1–4 remain importable. New prompt and collection references validate against known 2027 IDs. Imports validate all sections before writing and merge rather than erase progress. Write failures trigger the existing transactional rollback and recovery warning behavior.

Browser storage remains specific to an origin. Ports 3010 and 3011 have separate saves; export/import a workspace backup to move them deliberately. Local review actions do not alter saves on the live site. Contributions remain local and unsubmitted, as requested.

## Two companion books

Both books cover these same 24 discoveries, with 50 pages each. These local files are excluded from Git:

- `output/pdf/smarter-work-2027-practice-workbook.pdf` — exercises, fictional inputs, separate worked explanations and writing space.
- `output/pdf/smarter-work-2027-workplace-guide.pdf` — work prompts, output templates, checks, alternatives, references and writing space.

Run `npm run workbooks:2027` to regenerate the new books. The website uses the same jsPDF renderer for downloads. It uses built-in fonts and normalized punctuation without external font downloads. The original `npm run workbooks` command still targets only the archived 2026 books; it was not run during Phase 4.

`scripts/inspect-advent-pdfs.py` extracts text, checks all 24 day headings and page content, renders every page with Poppler, and checks character bounds with pdfplumber. It writes contact sheets and inspection metadata under `output/qa/advent-2027` and renders under `tmp/pdfs/advent-2027`. Required Python packages are pypdf, Pillow and pdfplumber; Poppler's pdftoppm must be on PATH. This session installed missing PDF inspection dependencies only into ignored `tmp/pdf-deps`.

## Local previews

Open the all-open review at [http://127.0.0.1:3011/?view=advent&edition=2027](http://127.0.0.1:3011/?view=advent&edition=2027). It serves `dist-team-review`, with a clear review banner and all 24 doors and both books available now. It is bound to loopback and runs in a hidden helper process.

The date-based preview remains [http://127.0.0.1:3010/?view=advent&edition=2027](http://127.0.0.1:3010/?view=advent&edition=2027), serving `dist`. On the verified local date, 30 December 2026, its new 2027 doors are correctly locked and the 2026 archive is available.

From the project directory:

```powershell
npm run build
npm run build:team-review
powershell -NoProfile -File scripts/start-advent-review.ps1
```

If the review helper is already running, rebuilding the review and refreshing the tab is enough. To stop only the registered review process:

```powershell
powershell -NoProfile -File scripts/stop-advent-review.ps1
```

The stop helper verifies process identity before stopping it. Existing Phase 1 start/stop helper filenames continue to operate the date-based preview on 3010. No repository root is served. `npm run test:browser` uses its own test servers on ports 3006–3008.

## Source review and limits

New instructions use documented capabilities checked on 30 December 2026. They do not predict future 2027 features. NotebookLM is identified alongside the current Gemini Notebook documentation naming. Tenant permissions and feature availability still require company-account checks. Official references are retained on each discovery and in both books:

- [Docs with Gemini](https://support.google.com/docs/answer/14206696?hl=en)
- [Sheets with Gemini](https://support.google.com/docs/answer/14356410?hl=en)
- [Slides with Gemini](https://support.google.com/docs/answer/14355071?hl=en)
- [Gemini Notebook](https://support.google.com/gemininotebook/answer/16215270?hl=en)
- [Gems](https://support.google.com/gemini/answer/15146780?hl=en)
- [Google Vids](https://support.google.com/a/users/answer/14819770?hl=en)
- [Workspace Studio starters and steps](https://support.google.com/workspace-studio/table/17176961?hl=en)
- [Conditional steps](https://support.google.com/workspace-studio/answer/16431010?hl=en)
- [Studio test runs](https://support.google.com/workspace-studio/answer/16663517?hl=en)
- [Manage and turn off flows](https://support.google.com/workspace-studio/answer/16766368?hl=en)

The website does not run AI tasks, create Studio flows or connect to a company tenant. Studio test runs in the actual tool can perform real actions; exercises retain private training outputs, checks and shutdown instructions. No employee pilot or productivity claim is established by software tests. Actual launch still needs source/access review and the company pilot described in the existing Pilot Pack.

See [output/PHASE4-VERIFICATION.md](output/PHASE4-VERIFICATION.md) for completed local checks and remaining verification limits.
