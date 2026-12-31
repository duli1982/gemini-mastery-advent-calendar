# Smarter Work launch review

**Decision — ready for a controlled employee pilot after a company access check. Hold the wider rollout until the pilot confirms people can complete and check a task.**

This review covers one browser-based employee experience. Learner, contributor and pilot organiser describe how people use it. The app has no separate administrator permissions, reviewer queue or authenticated user accounts. Contributions stay local by choice. No external publication, employee messaging or automation was performed.

## Highest priorities before wider use

| Priority and audience | Observation and consequence | Next check and acceptance criterion |
| --- | --- | --- |
| 1 · Employees and automation owners | The app provides instructions, examples and private test plans. Actual company feature availability and permissions remain unknown. Studio tests can send real notifications. | In a permitted training account, use fictional data. Verify each featured tool or its fallback. For each of the ten recipes verify the included, excluded and incomplete cases, recipient, actual output and shutdown. Withhold any recipe that acts outside the intended scope. |
| 2 · Employees and pilot lead | No employee pilot has been recorded. The displayed times are estimates. | Use the [pilot plan](../PILOT.md). Include Finance, HR or Recruitment, Operations and Reporting. Observe one workplace task and one practice exercise per person. Record whether each person finds it unaided, checks the output and reopens it the next day. Include correction time. Fix any repeated stumbling point before expanding. |
| 3 · Accessibility and support | Chromium checks do not establish how a screen reader, managed browser, physical phone or printed workbook will behave. | On the devices employees actually use, check keyboard and screen-reader navigation from search through save and restore, enlarged text, file access and both PDFs. Confirm locked dates and copy fallback are announced. Provide an accessible HTML route for each exercise. |
| 4 · Content owner | Google feature names and tool availability can change before December 2027. Local review makes every door available. | Recheck references and manual alternatives near release. Verify the date-based build using December 1, 23 and 24. Ensure the team review banner is absent and review access cannot be enabled by URL. Verify older saves on the intended origin before rollout. |

## Findings by view

| User journey | What works and what changed | Remaining improvement and how to verify it |
| --- | --- | --- |
| Employee starting on Home | The navy header, mint task area, nine labelled shortcuts and calendar link reduce scrolling. At 390px the header and review strip dropped from 240px to 150px. | Observe whether users understand the difference between a workflow and an activity. If several choose the wrong path, show the expected output next to each shortcut. |
| Search and Everyday Toolkit | Original search covered 48 activities and a limited workflow selection. It now also returns matching 2027 discovery metadata and Studio recipes. Locked results lead to a dated preview. | Search is based on words and a small set of synonyms. Track, task and experience narrow to 2026. Collect unsuccessful search phrases in the pilot and verify the intended result appears in the first few matches. |
| Workflows and department hubs | Quick and complete instructions support different levels of experience. A workflow can be pinned and resumed. | Returning from a long task can require finding the previous position again. Preserve the selected step and scroll position if the pilot shows repeat navigation. |
| Before You Send | Nine review prompts leave the human responsible for checking facts. Copy feedback resets when the text changes. | Check whether a participant can detect a deliberately wrong total using the source. A successful copy alone says nothing about accuracy. |
| Academy, calendar and archived lessons | The original links and 48 activities remain. A single set of 24 new discoveries supports practice and workplace use. Worked explanations are separate from practice inputs. | The Academy defaults to January. Consider opening the current month in 2027 when no month is specified. Retain direct links to selected months. |
| Automation Hub | Recipes include setup, fictional cases, manual alternatives and shutdown guidance. | Keep an owner and last successful company test date for each verified recipe. A documentation check alone cannot establish that a flow runs. |
| My Workspace | Section shortcuts lead to prompts, collections, recipes, older activities and backups. Duplicate identical prompt saves are prevented. The import limit now supports larger workspace exports up to 10 MB. | Progress is tied to a browser and origin. Confirm that managed browser cleanup does not erase it overnight. Verify a backup on a second profile before recommending migration. |
| Contributor | Local draft status is explicit. Unsaved edits are retained during internal navigation to the same draft route. Switching drafts warns about discarding edits. | Only saved drafts survive a full reload or enter backups. Confirm that expectation in the pilot. Keep external submission disabled. |
| Pilot organiser | A blank observation CSV and protocol are available. | Assign a contact for missing access and incorrect guidance. Validate that a pilot participant knows where to report a problem. |

## Local review links

[Redesigned Home](http://127.0.0.1:3011/) · [2027 calendar](http://127.0.0.1:3011/?view=advent&edition=2027) · [Pilot pack](http://127.0.0.1:3011/?view=pilot) · [Date-based preview](http://127.0.0.1:3010/)

The two preview origins keep separate browser data. Backups include personal prompts and saved contribution drafts. Keep exported files in an appropriate location. The existing workbook files were preserved.


## Local evidence

Both date-based and review builds passed. All 62 unit tests and 63 Chromium tests passed with two browser workers. The initial redesign run flagged a keyboard-inaccessible scrolling prompt. The final run verified the focus fix. A separate layout pass checked 15 routes and states at 320, 390, 850 and 1366 CSS pixels for page overflow and header overlap. The updated Home page was refreshed in the in-app browser with no error entries observed.

- When a phone user searches for a spreadsheet problem, the correct discovery opens. Before its release the normal build shows the opening date and withholds the exercise.
- When a user double-clicks Save my template, a single template remains. Workspace shortcuts move focus to the selected section even with a 150-character template name.
- When a contributor leaves and returns to a new draft in the same visit, unsaved text returns. Saving clears the unsaved status.
- When a valid workspace export exceeds 1 MB, it can be read back. The new 10 MB limit rejects oversized input.

Local logs are in tmp/ui-core.log, tmp/ui-final.log, tmp/ui-build.log and tmp/ui-review.log. No remote changes or deployment.
