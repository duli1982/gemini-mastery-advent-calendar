# Phase 1 local verification

Verified on 29 December 2026 in the GitHub-connected working directory, on development branch `codex/smarter-work-2027`.

## Results

| Check | Result |
| --- | --- |
| `npm test` | 39 passed, zero failures, exit 0 |
| `npm run build` | TypeScript and production Vite build passed, exit 0 |
| `npm run build:team-review` | TypeScript and all-open review build passed, exit 0 |
| `npm run test:browser` | 41 Chromium tests passed, zero failures, exit 0 |
| Final focused browser checks | 10 passed after the final edition-label and departmental-check changes, exit 0 |
| Preview helper lifecycle | Started on 3010, verified HTTP 200, stopped only its own process, restarted successfully |
| Interactive preview | Opened visibly in ChatGPT, followed Home > Write an email > Open activity > Customise this prompt, inspected the actual controls, returned to Home |
| Preview console | No error entries observed |
| `git diff --check` | Passed |

## Observable checks

1. When a colleague searches for invoice exceptions, the Finance Exception Review appears first. Analyse data produces relevant data activities. Unknown text gives a useful empty state. A homepage query survives refresh.
2. When a colleague customises and saves a prompt, it appears in My Workspace after reload. Copy has a manual fallback. A simulated storage failure reports the error and retains entered preferences.
3. When a version 2 workspace backup is exported and restored after clearing test storage, custom prompts and saved activity flags return. Existing version 1 progress backups remain accepted. Invalid inputs are rejected before import.
4. When a historical activity or toolkit link is opened, it resolves to the same content. Public date locks, January permanent availability, independent track progress, reminders and both PDF download paths remain covered by regression tests.
5. When Home, Learn, Workspace and expanded prompt controls are viewed at 320px and 390px, there is no horizontal page overflow. Existing accessibility checks and the expanded builder and populated workspace checks pass.

## Fixes during verification

The first browser run passed 38 of 41 tests. It exposed a new contrast issue in the personal templates introduction, which was corrected. Two historical tests still expected the removed navigation and automatic welcome presentation. They were updated to test the approved Home navigation and optional guide. The complete rerun passed all 41 tests.

The preview stop helper initially compared a JSON date with a string. PowerShell parsed the JSON date automatically, causing the identity check to refuse to stop the server. It now compares UTC timestamps and was tested through stop and restart.

## Scope and limits

The original activity content and checked-in PDF workbooks were retained. No Google company tenant was used, no new Google capabilities were assumed, and no productivity improvements were claimed. Browser testing used Chromium. No Cloudflare deployment, remote push or production change was performed. The new seasonal 2027 activities belong to a later phase.

The persistent preview is http://127.0.0.1:3010/ and serves only the production `dist` build on loopback. Browser progress here belongs to the local preview origin and is separate from the live Cloudflare site. See PHASE1.md and the preview helper scripts for restart and stop instructions.

Detailed command logs are in ignored `tmp/phase1-core.log`, `tmp/phase1-build.log`, `tmp/phase1-review.log`, `tmp/phase1-browser-final.log` and `tmp/phase1-smoke.log`. Historical failed-run output remains in `tmp/phase1-browser.log`.
