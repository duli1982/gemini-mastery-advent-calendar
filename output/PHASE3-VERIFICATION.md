# Phase 3 local verification

Verified on 29 December 2026 on codex/smarter-work-2027. Development and testing remained local.

## Results

| Check | Result |
| --- | --- |
| npm test | 52 passed, exit 0 |
| npm run build | TypeScript and production Vite build passed, exit 0 |
| npm run build:team-review | TypeScript and review Vite build passed, exit 0 |
| npm run test:browser | 53 Chromium tests passed, exit 0 |
| Focused Phase 3 browser rerun | 6 passed after the draft label correction |
| git diff --check | Passed |
| Original activity content | Six original content modules match the Phase 2 snapshot byte for byte |
| Archived PDF integrity | Both file hashes match the baseline in Git |
| Persistent preview | HTTP 200 on loopback port 3010 |

## Observable checks

1. When a colleague chooses a monthly theme, four existing activities appear. Existing tried flags drive the monthly count and month links survive reload. Original activity links open the correct lesson. December clearly labels the 2027 seasonal campaign as planned and links to the existing calendar.
2. When a colleague browses the Automation Hub, all ten recipes resolve through direct links. Type and search filters combine, empty results can be cleared, and each recipe has three fictional cases with separately revealed expected outcomes. Recipe guides download. Saving a recipe persists it in My Workspace.
3. When a colleague saves a contribution, it remains a local unsubmitted draft. Reopening restores its fields. Copy and text export remain local. Removal and Undo work. Workspace backup version 4 restores drafts and recipe saves alongside existing data. The browser test recorded no external network requests during this complete contribution journey.
4. When storage or clipboard access fails, the recipe remains usable, saving reports the failure and manual copying remains available. Unit tests reject malformed references before import and check rollback after a simulated write failure. Backup versions 1, 2 and 3 remain supported.
5. When the Academy, Automation Hub, a recipe, community preparation and pilot page are inspected, automated accessibility checks pass and pages fit 320px and 390px widths. The pilot observation CSV is blank apart from headers. Existing calendar, progress, keyboard, search, backup and workbook regressions continue to pass.

## Corrections during verification

The first full browser run passed 52 of 53 tests. A restored contribution textarea had the expected data but required an explicit control label for reliable selection. Input and textarea labels were made explicit. Saved draft removal with Undo was added and verified. The focused rerun passed all six Phase 3 tests, followed by a full run passing all 53 browser tests.

Recipe guidance distinguishes starter filtering from manual step tests. Expected outcomes are test plans. They are never presented as actual tenant execution results.

## Visible preview

The in-app browser was refreshed and exercised through Learn, the monthly Academy, Automation Hub and the complete request-brief recipe. The desktop layouts, source links, fictional test plan, human review and disabling guidance were inspected. No console error entries were observed. The tab was returned to the Learning Academy and kept open for the user.

The preview remains at http://127.0.0.1:3010/ using the existing loopback helper. Data on this local origin remains separate from the live Cloudflare site. See PHASE3.md for scope, official source links and preview instructions.

## Evidence and limits

Detailed logs remain in ignored tmp/phase3-core.log, tmp/phase3-build.log, tmp/phase3-review.log, tmp/phase3-browser-final.log and tmp/phase3-targeted.log. Earlier failed-run output remains in tmp/phase3-browser.log.

Official Google documentation was reviewed, but no Studio flow was created or run in a company tenant. No employee pilot was conducted. Community contributions remain local by the user's explicit choice. No form submission, editorial approval, productivity benefit, remote push or deployment is claimed. Browser testing used Chromium. The new 24 seasonal activities remain Phase 4 work.
