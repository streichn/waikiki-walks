# Handoff: live sessions and improvement runs

Shared notes between Nick's live Claude sessions and the scheduled improvement runs. Read this first, every run. Newest first. Keep entries short.

## Rules for improvement runs
- Build on the latest main. Live sessions commit straight to main, often several times a day: read `git log -20 main` and CHANGELOG.md before choosing work, and never redo something already on main.
- If one of your earlier pull requests is now replaced by work on main, close it with a one-line note saying what replaced it. Keep at most three of your own pull requests open; if more are open, tidy them (rebase, merge-ready, or close) instead of starting new work.
- Veneeta's email is handled by the live session when Nick is around. Before fixing one of her comments, check docs/FEEDBACK.md and main: if it is already marked fixed, skip it.
- Questions for Nick go in "Questions for Nick" below and in the push notification, first sentence.
- Never run SQL against the live database or deploy functions; list what Nick must run in the pull request.

## 2026-12-09 · Scheduled run
- Her 8 Dec 19:30Z answers to 'One clean list' (red, typed under each number). Applied: VIII-15 1922 sentence as stop 15's own first paragraph. Found in the HTML of her 7 Dec 20:15Z reply: red Go on X-g and X-h (Nick's 8 Dec email had already told her they were done); applied in MOM_9DEC. Waiting: Hobron Lane directions (Nick's 21:23Z question), VIII-d (after the rain), Look or Walk (this week). Jason's maps: she wrote "IDK", so Nick decides.
- Nick promised her on 8 Dec that morning emails are a short hello with no lists; the morning email keeps the review reminder to one line.
- Walk IV re-check: IV-j (new). Next re-check: Walk V. This branch builds on #56 (improve/2026-12-08-1430).

## 2026-12-08 · Scheduled run
- Her 7 Dec 21:42Z answers came after the live session's 21:31Z email: VIII-25 photo from 28, VIII-16 Saint. Applied here (MOM_8DEC). The live session's Walk VIII work of 7 Dec (photos, Saint at 15 and 17, beige and green, City Mill, library name) is not on any branch on GitHub; merge carefully, as both touch PHOTO_MOVES and the MOM_ blocks in build_data.py.
- She answers by typing or colouring text red inside our quoted email. Always read her replies as HTML (FULL_CONTENT) and look for color:#EE0000; the plain text hides which words are hers.
- Nick, 8 Dec: the live session's unpushed Walk VIII work was redone on this branch from her email (MOM_8DEC, PHOTO_MOVES and the heading block after it in build_data.py). If the old local copy turns up, drop it rather than merge it.
- Later the same day (live, with Nick): her 7 Dec 20:32Z reply had answered I-i and Q-5 by turning our text red; plain text hides that, so read her replies as HTML. Applied I-i, Q-5 and III-d (grand-niece, Nick's word). The last tab is now Info with the book's opening sections as separate pages.
- I-i, Q-5, X-g, X-h resent on the review email at her request. Draft for Nick in Gmail explains "Walk II questions 2 to 6". Walk III re-check: nothing new. Next re-check: Walk IV.
- No feature work: 15 pull requests are open, well over the limit of three. This branch builds on #54 (which holds #53).

## 2026-12-07 · Scheduled run
- Veneeta's 6 Dec emails were all answered by the live session (Nick's 08:52Z email). Morning email sent; I-i and Q-5 sent on the review email (now waiting). Walk II re-check: nothing new. Next re-check: Walk III.
- This PR builds on #53 (mom/2026-12-07) and adds the direction arrows she asked for (Walk X 32, 33, 50) on every walk's street map and book map. Not in the web preview, because preview/solid-trail is reworking the preview's line; add routeArrows there once that lands.

## 2026-12-06 · Scheduled run
- Veneeta wrote nothing new since her Walk II notes (4 Dec). Morning email sent. No new review items were waiting to send.
- Narration check: walks.json `nh` vs narration.ts `h`; stale recordings no longer play. build_data.py prints the stops to record again (21 today). bundle_native.py now needs walks.json built by this version of build_data.py (it reads `nh`).
- Walk I re-check: new I-i and Q-5 (status new), for tomorrow's review email. Next re-check: Walk II.
- #46, #48 and #49 are fully included in #50 (all their commits are in it) and can be closed; this run could not close them (not permitted). This PR (#51) builds on #50.

## 2026-12-04 · Scheduled run
- Her 3 Dec Walk I notes from her first walk (stops 2, 7, 10, 14, 23, 27) were not yet applied; now in MOM_4DEC (build_data.py) on improve/2026-12-04-1428, which builds on #48 plus build/testflight-1 up to acf910b. The live session had done the list layout, her Walk IX answers and nā ‘io.
- Narration mp3s for I-03, I-07, I-10, I-14, I-23 and I-27 now read the old text; regenerate them in the next narration batch.
- X-g and X-h sent to her 4 Dec. Walk XI re-check: nothing new.

## Current state (21 Nov 2026, live session)
- Maps: every walk uses the cartographer's vector maps (book/cartographer/, scripts/georef/carto_maps.py). Pins sit on his printed numbers, with author moves in pin_overrides.json. The route is her dotted line (yellow dots on both maps); the walked part fills in see-through blue, live along the current leg. Stop pins on the street map: blue, red for the current stop, purple for side trips.
- Before unlocking: no book maps; the street map shows only the stops you can open (Walk IV stops 1 to 5, or a locked walk's first stop).
- Reading: Read / Pause / Resume button above the stop text; Audio mode (read on arrival) beside Next stop.
- All open pull requests up to #28 were merged or closed on 21 Nov 2026.
- Waiting on Nick: run server/003_security_and_limits.sql, redeploy the lens and delete-account functions, set an Anthropic Console spend limit.
- Waiting on Veneeta: twelve possible book typos (docs/BOOK_UPDATES.md), five possibly dated places, permission to use Jason Nakano's map files, the red note near Walk XI stop 6.

## Decisions from Nick (22 Nov 2026)

- Reduce Motion (PR #29): leave it out for now. Only the "Did you know?" card change went in. Don't re-propose the map, sheet or banner motion changes unless Nick asks.
- Welcome screens (PR #30): merged.
- Camera "What am I looking at?": shows Coming soon until the lens endpoint is deployed (LENS_LIVE in src/config.ts).

## Map lines and look-at stops (Nick and Veneeta by phone, 22 Nov 2026)

- The route is her dotted line, exactly. Never draw or route a path of our own, and never jog the line out to a pin.
- Some numbers sit off her line (Walk III: 2, 5, 6, 8, from Veneeta). The walker looks at them from the line; there is no arrival alert, and the walker taps Next. At Nick's request, Claude applied the same rule to every walk (75 stops in scripts/georef/look_stops.json, each with its reason); they are going to Veneeta to confirm. Change that list only with Nick's or Veneeta's word.
- The book text's bold "Walk ..." directions say where to go; when the line and the text disagree, ask Veneeta.

## 2026-12-03 · Scheduled run
- Veneeta wrote only that she was dressed up for her first walk with the app on 2 Dec, about 11 to 11:30 after class; no review answers. IX-b, IX-c and Q-4 sent. Walk X re-check: X-g, X-h (new, for tomorrow's review email). Branch improve/2026-12-03-1500 = #46 + build/testflight-1 + a keep-screen-on setting. Closed #37 and #38 (both already inside #46).

## 2026-12-01 · Scheduled run
- Built on build/testflight-1 (PR #44, which already holds #37 to #42 and the 30 Nov mom branches) and merged #43 into it, so this PR replaces #43 (closed). Merge #44 first, then this one.
- Her 30 Nov answers (VI-14, Walk V look or walk, XI-20) were already applied by the live session; nothing new to fix. Walk VI Look or Walk sent to her on the review email.
- Re-check: Walk VIII. New: VIII-c, VIII-d (go out in tomorrow's review email). Next re-check: Walk IX.
- No feature work: five of the run's own pull requests were open (#31, #33, #37, #38, #43), over the limit of three, so this run tidied instead.

## 2026-11-30 · Scheduled run
- Veneeta's 29 Nov emails ('questions and changes', 'look/walk') were already answered and applied live (PR #42). Nothing new from her since. VI-a sent to her today. Re-check: Walk VII, nothing new.
- Nine PRs were open, so no new feature this run: this branch is #42 plus #41 (merged in), with docs only. #41 closed as included here.

## 2026-11-29 · Scheduled run
- Veneeta asked on 28 Nov (18:59Z, "Fw: Delete this in Walk III") why the morning emails kept asking about Go / No-go answers she had already given in red. Cause: on 25 Nov she sent two replies about 50 minutes apart and only the second was read. Before counting what is still waiting, read every one of her replies in the review thread, and check the HTML for her red text (the plain text loses the color). A draft apology with the full list of applied answers is in Nick's Drafts.
- V-a sent to her today. Re-check: Walk VI, new VI-a (tortoise year, 1928 in the book, 1929 in the sources). Six PRs are open (#31, #33, #37 to #40), all mergeable; this run added only a docs PR on top of #40 and no new feature.

## 2026-11-28 · Scheduled run
- Built on PR #37 (not yet merged). Walk page: Directions to the start (stop 1) and the dead Share button removed. Re-check: Walk V, new V-a. Her mail since 27 Nov was the house pages (already answered by Nick on 27 Nov) and a note on his children's book. The web preview is unchanged (its published app.js is still newer than main; not republished).

## 2026-11-27 · Scheduled run
- Walk IV re-check: new IV-f to IV-i, sent to her 27 Nov at Nick's word (banyan wording "over 100-year-old", Nick). III-d and III-e also sent today.
- Text: PARA_JOINS in build_data.py rejoins three page-break splits before a capital letter.
- Open PRs: #32 and #34 closed at Nick's word (27 Nov). #31 and #33 brought up to date with main (merge, no rebase).
- The published preview's app.js is newer than main (a live session, likely narration-audio), so this run did not republish it.

## 2026-12-02 · Scheduled run
- No new email from Veneeta since 30 Nov (her mural photos of 1 Dec came outside email and were answered in the live session). VIII-c and VIII-d sent to her today. Branch improve/2026-12-02-1420 builds on build/testflight-1 (#44) and includes #45. Text cleanup: seven extraction slips fixed; Walk IX re-check (IX-b, IX-c, Q-4 new).

## 2026-11-26 · Scheduled run
- Her 25 Nov 21:23Z reply did answer the look-at list (the live session read it as blank): Walk I has only stop 9; the other walks she will review herself. Walk I is applied in PR improve/2026-11-26-1430. Re-check: Walk III, new III-d and III-e.

## 2026-11-25 · Live session (evening)
- Veneeta answered part of the go / no-go list by email (reply in "Delete this in Walk III", 21:23Z and 22:16Z). Her written answers are applied in TEXT_FIXES (scripts/build_data.py); IDs and wording in docs/BOOK_UPDATES.md and docs/MOM_REVIEW.md. A fix may now empty a paragraph or start a new one with a blank line.
- Left blank by her, so still waiting: I-12, I-27, I-28, I-5, IV-a (Ho‘okela, IV-23 and V-19), IV-b, IV-c, VII-a, VII-b, VII-d, VII-f, VII-g, VIII-a, IX-a, X-a to X-f, XII-a, and the look-at stops on other walks (she marked none; not treated as agreement).
- Reading layout (margins, line spacing, smaller text) is in PR #34.

## Questions for Nick
- Look-at stops on Walks II and IV to XII: Veneeta wrote on 25 Nov that most of Claude's picks are different from Walk III and she will review each walk herself. Keep them as they are until she does, or turn them back into normal arrival stops now? (asked 26 Nov)

## 2026-11-22 · Scheduled run, 13:00Z
- No new app comments from Veneeta. PR #29 (Reduce Motion) is open; this run worked on the welcome screens instead (Skip, what is free, honest arrival copy). It uses Reanimated's useReducedMotion, so it does not depend on #29.
