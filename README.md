# Smarter Work — local 2027 development

Phase 4 adds the 24 new 2027 Advent discoveries, seasonal appearance, independent progress, date-based access and two new 50-page companion books. See [PHASE4.md](PHASE4.md) and [Phase 4 verification](output/PHASE4-VERIFICATION.md). The all-open local review is [port 3011](http://127.0.0.1:3011/?view=advent&edition=2027); the date-based preview remains [port 3010](http://127.0.0.1:3010/?view=advent&edition=2027). Nothing has been deployed.

Phase 3 adds the monthly Learning Academy, ten documentation-checked Studio recipes, local contribution drafts and an employee pilot pack. See [PHASE3.md](PHASE3.md) and [Phase 3 verification](output/PHASE3-VERIFICATION.md). Contributions stay in the browser.

Phase 2 adds ten complete workflows, fourteen department collections, Before You Send review prompts and workspace organisation. See [PHASE2.md](PHASE2.md) for the current scope and [verification results](output/PHASE2-VERIFICATION.md).

The year-round platform is developed on `codex/smarter-work-2027`. See [PHASE1.md](PHASE1.md) for the implemented scope, local preview, compatibility and verification. The historical 2026 documentation follows.

# 24 Days of Smarter Work

From the People, to the People. Practical ways to use AI in everyday work, collected in one place.

A complete 2026 edition of the original Gemini Mastery advent calendar: one React application, two tracks, 48 fully authored activities and two PDF workbooks. The previous edition remains available in the repository's Git history.

## Everyday use

- **Search** covers quick templates, workflows, lessons, discoveries and recipes. When nothing matches every word, it corrects one-letter typing mistakes and shows the closest matches. Sections without results are hidden. Everyday words and their site equivalents are listed in `src/lib/search.ts`; add new ones there.
- **My prompts** appear on Home: favourites first, or the three latest when none is marked. In My Workspace, people can write, edit, favourite, remove and restore prompts.
- **One prompt box** (`src/components/PromptBox.tsx`) is used in templates, lessons, workflow steps and calendar work prompts. Filling blanks, customising and saving happen in one place, and the single copy button copies exactly the text shown.
- **Workflows** fold the output template, fictional example, final review and help at the end of the page.
- **Blanks:** a `[blank]` gets a box when it is a short detail. Blanks that stand for a document or table are listed in `materialBlanks` (`src/lib/blanks.ts`) and shown as items to attach in Google. Typed details stay in memory: they are never saved, sent or put in a backup.
- **Quick templates** (`src/content/starts.ts`) are single prompts for one task, grouped on one page that opens from Templates in the menu. Add one to a group in `journeys`; when its task differs from the linked lesson, add its guidance to `ownGuides`.
- A damaged saved prompt no longer hides the others or blocks a backup. It is kept until the person removes it.
- Used at work is stored separately for each quick template.
- Home links to the 2027 calendar from 1 November 2027. Direct links and search still reach it earlier.

## Run locally

Requires Node.js 22+ and npm.

```powershell
npm install
npm run dev:review
```

Open http://127.0.0.1:3006. Review mode opens all activities and workbook downloads and displays a visible banner. `npm run dev` uses real local dates instead.

```powershell
npm run build
npm run preview
```

The production preview is http://127.0.0.1:3007. Cloudflare has separate public and team-review Worker configurations, both using this repository. See [CLOUDFLARE.md](CLOUDFLARE.md) for live addresses, deployment commands, GitHub branch settings and review retirement. The existing Vercel integration remains supported by `npm run build:hosting`: production and ordinary branches use dates; the dedicated team-review Preview branch opens all doors. See [TEAM_REVIEW.md](TEAM_REVIEW.md) for Vercel review settings.

## Automatic checks

`.github/workflows/checks.yml` runs on every pull request and on pushes to `main`: code format, unit tests, both builds, a security check of the shipped packages and the browser tests. To stop a failing change from being merged, make these checks required in the GitHub branch settings.

Run `npm run format` before committing.

## Calendar and learner behavior

- The How to use button in the header opens a short guide explaining both tracks, Open / Try / Keep, work versus practice prompts, local progress and calendar access. It never opens by itself. Escape closes it and returns focus to the button. Incoming lesson/toolkit links are preserved, with only one modal open at a time.
- Guided Learning is a four-chapter sequence; Business Activities is a practical departmental collection. Neither track requires completion of earlier lessons.
- Stable lesson links: `?track=guided&day=21` or `?track=business&day=5`. Task discovery is `?view=discover`, combined saves are `?view=saved`, and the year-round toolkit is `?view=toolkit` (for example `?view=toolkit&task=email`). Invalid and mixed routes show the chooser. Browser back/forward works.
- Day N unlocks at 00:00 on December N, 2026 in the visitor's local timezone. It stays available in January 2027 and later. Both full workbooks unlock December 24.
- Eight separate Everyday Toolkit work templates are always available. They show reusable work instructions and department examples, while their calendar lessons, practice solutions and full workbook downloads retain the December locks. Studio and video setup are not presented as instant tasks.
- `npm run dev:review` is a separate development mode. Normal builds, including `vite build --mode review`, disable review access. The explicit `npm run build:team-review` creates an all-open build in `dist-team-review` and rejects Vercel production deployment. There is no `openAll` URL override. The temporary review branch and enable switch are in `team-review.config.json`.
- This static date gate supports the learning experience; lesson content is bundled, so it is not access control for confidential material.
- Opened, tried, saved and used-at-work are independent browser-local flags, isolated by edition, track and activity. Earlier 2026 progress gains `used: false` without losing other flags. No 2025 progress is imported. An Everyday Toolkit template can be saved/used before December without opening or completing its locked calendar lesson. Filters are retained while switching calendar tracks within a session; they reset on reload.
- Discovery searches both tracks with common task synonyms, task/department/tool filters, duration and experience. Locked lessons expose discovery metadata only. Business lessons start in work mode; guided lessons start with practice. Every lesson links to a related activity in the other track, with that activity's normal unlock date.
- Each calendar has full-width labelled search, department and tool controls, plus All activities / Unopened / Saved progress filters. Unopened means available and not opened, not merely untried. Catch-up clears other filters in that track so waiting activities are visible. The discovery page retains its existing layout.
- During the public December release, a combined reminder shows today's door, earlier unopened activities, an optional practice suggestion or an up-to-date message. An unlock while the site is in use produces one short notification with an Open action; returning to a tab refreshes its clock. Dates use the visitor's local timezone. Reminders do not repeat the 2026 daily schedule in 2027, although unopened activities remain available.
- Dismiss for today is stored separately for each track and expires at local midnight. Remind me next visit hides the panel until the page is reloaded or reopened; moving between tracks/pages in the current visit does not undo it. Show calendar reminders restores the panel immediately. Progress and preferences update between open tabs on the same origin. Blocked storage leaves in-memory reminders usable and provides feedback.
- These are in-app reminders only: no browser permission, push service, email or Google Chat sender is added. The review versions show their all-open banner and Unopened filter without date-driven reminders. Daily company announcements, if desired, need a separately configured communication channel; this browser-local site cannot identify absent employees.
- The most recently visited lesson or starter template is kept for Continue where I stopped. Toolkit backup/export stores activity IDs and progress flags only. Import validates the edition and flags and merges them without clearing existing progress. Browser-local progress does not sync automatically.
- No analytics, sign-in, backend, external fonts or company account connection. Employees use the copied instructions in their own approved Google tools. Test Studio runs are real actions in those tools and use learner-owned test notifications.

## Content maintenance

`src/identity.ts` contains the site name, the From the People, to the People attribution and the collection description. The guide is in `src/components/WelcomeGuide.tsx`; its preference helper is in `src/lib/welcome.ts`, and responsive guide/header styling is in `src/welcome.css`. Static browser metadata is in `index.html`. Workbooks and job aids use the same neutral attribution. Do not imply the fictional exercises are proven company workflows or verified colleague contributions.

Edit `src/content/business.ts` and `src/content/guided.ts` for the learning activities. `src/content/work.ts` contains all work guides, cross-track links, the eight task categories, and twelve department variations covering eight departments. Each guide has a use case, inputs, app link, steps, reusable prompt, output, template, checks, duration and experience level. Department variations also carry their own app and workflow instructions. Keep IDs stable so progress matches the same lesson.

`src/content/practice.ts` contains fictional text/CSV inputs and separate worked explanations. `exercisePrompt` copies only inputs and rules. Keep solutions out of input text; the Reveal the worked example section renders solutions after the learner runs the exercise. Shared official references and access fallbacks live in `src/content/shared.ts`.

The supplied Enterprise palette is implemented in `src/enterprise.css`: navy `#0F1941`, guiding yellow `#E6FF00`, blue `#2175D9`, off-white `#F7F5F0`, and turquoise `#6BA5B4`. These values were sampled from the supplied reference. Navy dominates page backgrounds; yellow identifies selected controls and key actions; light lesson surfaces keep the text readable. The favicon, browser theme color and workbook renderer use the same palette. Layout rules remain in `src/styles.css`.

`src/lib/reminders.ts` defines reminder summaries and local preference storage. `src/components/CalendarReminders.tsx` renders the combined panel; `src/calendar.css` styles that panel and the calendar-only filter layout. These do not change the existing discovery-page filter styles or workbook content.

Each lesson includes its full learning activity plus Use it for my work and Practise with an example. Copy work prompt contains no fictional case data. Copy prompt + practice inputs includes the actual fictional inputs but excludes worked answers. Copy activity link preserves the current lesson or starter URL. Work job aids download as readable text with inputs, prompt, output template, checks and sources; table templates use tabs for pasting into Sheets. No company-owned template links are invented. Historical comparison notes remain editorial metadata only.

Google documentation was checked on 18 October 2026. These exercises have not been executed inside a company tenant. Recheck documentation, tenant access and current Gems/Skills naming before launch. Keep Workspace Studio distinct from Google's creative-media product. Do not convert fictional procedures into claims about internal policy.

## Workbooks and verification

```powershell
npm test
npx playwright install chromium
npm run build
npm run build:team-review
npm run test:browser
npm run workbooks
```

`npm run workbooks` generates both full PDFs under `output/pdf` using the same content and rendering function as the browser download. Built-in PDF fonts and normalized punctuation avoid runtime font downloads. Both books include all practice materials and writing space.

For the new edition, `npm run workbooks:2027` generates the 2027 Practice Workbook and Workplace Guide without rewriting either archived 2026 PDF. Both new books cover the same single set of 24 discoveries. The practice book separates fictional inputs from worked explanations; the workplace book contains work prompts and templates. Browser downloads use the same generator. See PHASE4.md for dates, backup compatibility and PDF QA.

Core tests cover content completeness, CSV structure, date boundaries in four timezones, route validation, progress isolation/storage failures, and locked-content search. Browser tests exercise both tracks, saved/tried behavior, downloads, clipboard fallback, keyboard focus, production date gating and mobile layouts. Automated accessibility checks cover WCAG A/AA issues; keyboard and visual review supplement them.

See `output/VERIFICATION.md` for the 2026 verification record. `PILOT.md` describes the remaining company-account pilot; software tests do not establish Google tenant availability or measured employee benefits.

For PDF QA, render every page with Poppler into `tmp/pdfs/guided` and `tmp/pdfs/business` (prefix `page`), then run `scripts/inspect-workbooks.py` with Python, Pillow and pypdf. An optional first argument selects a different render directory. Contact sheets and inspection metadata are written to `output/qa`. Browser tests generate app screenshots in `output/screenshots`. These generated QA files are ignored by Git; only the 2026 workbooks are tracked in `output/pdf`.

## Baseline changes

The 2025 app's numbered gifts, activity modal, local progress, countdown and client-side PDF behavior informed this edition. A typed two-track model replaces the single hard-coded calendar. Bundled CSS replaces the Tailwind CDN. A correctly typed error boundary and a hook-safe countdown replace the earlier problem areas. Live AI calls are not required; no task is executed on an employee's behalf by this learning site.
