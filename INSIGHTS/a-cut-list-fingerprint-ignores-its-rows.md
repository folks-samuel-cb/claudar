---
date: 2026-12-18
ticket: GH-0
type: gotcha
status: active
tags: [claude-code, askuserquestion, herdr, short-pane, fingerprint]
---
The rows a short pane shows of a cut question list move with the cursor, and a `↑ N more` line can
sit between them and the question. `parseMenu` fingerprints a cut list (first shown index above 1,
or `+N more options` / `↓ N more` below) without its options, and skips the `↑ N more` line when
it reads the question. Not measured: a pane of 10 rows or fewer may draw no option row at all,
which parses to no menu.
