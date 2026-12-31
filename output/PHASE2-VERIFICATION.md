# Phase 2 local verification

Verified on 29 December 2026 on codex/smarter-work-2027. Development and testing remained local.

## Results

| Check | Result |
| --- | --- |
| npm test | 46 passed, exit 0 |
| npm run build | TypeScript and production Vite build passed, exit 0 |
| npm run build:team-review | TypeScript and review Vite build passed, exit 0 |
| npm run test:browser | 47 Chromium tests passed, exit 0 |
| git diff --check | Passed |
| Archived PDF integrity | Both file hashes match the baseline in Git |

## Observable checks

1. When a colleague chooses the Finance hub and a tool filter, matching complete workflows appear. Unknown search text shows an empty state and filters can be cleared. All ten workflows open through direct links, expose three connected stages and provide a Quick path. Practice explanations remain hidden until explicitly revealed. Workflow text guides download successfully.
2. When a workflow is pinned or marked used, My Workspace reflects the selection. Collection creation, duplicate-name rejection, item addition, renaming, removal and Undo were exercised. Pins, collections and recent history persist across reloads. Continue where I stopped returns to the last complete workflow.
3. When a version 3 backup is restored, progress, templates and organisation data are preserved. Version 1 and version 2 remain accepted. Unit tests cover invalid references, duplicate collections, merging and rollback after a simulated storage write failure. A failure during rollback is reported explicitly by the implementation.
4. When a colleague copies a review prompt and the clipboard is unavailable, the text remains available for manual copying. A failed pin operation reports the storage error while keeping the workflow usable and unpinned.
5. When Home, the library, a department hub, a workflow, review prompts and a populated workspace are checked, automated accessibility checks pass. Pages fit 320px and 390px widths. Existing keyboard, modal, date, progress, reminder, search and workbook download regressions continue to pass.

## Corrections during verification

The first browser run passed 44 of 47 tests. It found a low-contrast homepage card label and exact-label lookup failures on the department and collection selectors. Card contrast and explicit control labels were corrected. The full rerun passed all 47 tests.

New pages were split into separately loaded chunks after the first build crossed the 500 kB chunk warning threshold. The final production main chunk is approximately 494 kB before compression and 152 kB compressed. Both builds completed without the earlier size warning.

## Evidence and limits

The visible in-app preview was refreshed and exercised through Workflows, the Finance hub and Invoice exception review. The Complete and Quick paths were inspected, and the preview was returned to Home. No console error entries were observed. The server returned HTTP 200 on loopback port 3010.

Detailed logs remain in ignored tmp/phase2-core.log, tmp/phase2-build.log, tmp/phase2-review.log and tmp/phase2-browser-final.log. The earlier failed run remains in tmp/phase2-browser.log. PHASE2.md links the official Google guidance reviewed for the new instructions.

The workflows are authored instructional material with fictional examples. Google feature availability and business outcomes were not tested inside the company tenant. The website supplies prompts and review templates, without executing AI or independently verifying results. Browser checks used Chromium. No remote push, Cloudflare deployment or production change was performed.

The persistent preview uses http://127.0.0.1:3010/ and the existing loopback helper. The local origin retains its browser data independently of the live website. The original 48 activities and both checked-in PDF workbooks remain available.
