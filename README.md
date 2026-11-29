# Smart Campus Room Availability Checker — Practice #12

AI-Driven Software Engineering (KBTU) — Lesson #12 practice: **compare code-based and low-code solutions**.
Student: **Shakarbekov Zhakhongir**, ID **24B032107**, class group: Tuesday 16:00–19:00.

| Track | Live demo | Source / export |
|---|---|---|
| Code-based (HTML + JavaScript) | https://zhakha749.github.io/smart-campus-practice12/ | this repository |
| Low-code (Appsmith Cloud, free plan) | https://app.appsmith.com/app/smart-campus-checker-low-code/page1-6b0c655e39952108167b4a70 | https://github.com/Zhakha749/smart-campus-lowcode-appsmith (Appsmith Git sync) + `lowcode/appsmith/Rules.js` |

The full report (PDF) is in [`report/`](report/), screenshots are in [`screenshots/`](screenshots/).

## Scenario

One fictional room (`Smart Campus Room 204`) with three fixed fictional bookings on 2026-12-15
(09:00–10:30, 11:00–12:00, 14:00–16:00, UTC+05:00). A student selects a future start time and a
duration; the system answers **Available / Unavailable** with a reason. No real personal data, no login,
no payment, no production database.

## Shared contract

`checkAvailability({ start, durationMin, blocked }, bookings, now) -> { available, reasonCode, message }`

| AC | Rule | Reason code |
|---|---|---|
| AC1 | Start time must be in the future | `ERR_START_NOT_FUTURE` (`ERR_START_INVALID` for unparsable input) |
| AC2 | 0 < duration ≤ 120 minutes (whole minutes) | `ERR_DURATION_RANGE` / `ERR_DURATION_INVALID` |
| AC3 | Overlapping booking ⇒ unavailable (half-open intervals, touching ends allowed) | `UNAVAILABLE_OVERLAP` |
| AC4 | Blocked room ⇒ unavailable | `UNAVAILABLE_BLOCKED` |
| AC5 | Clear decision, existing bookings never changed | `OK_AVAILABLE` + frozen data |
| AC6 | Invalid input gets understandable feedback | `ERR_*` messages |

## Code-based structure

```
src/data.js          fictional room + frozen bookings
src/validation.js    layer 1: input validation (AC1, AC2, AC6)
src/availability.js  layer 2: deterministic availability rules (AC3, AC4, AC5)
src/engine.js        public contract checkAvailability()
src/ui.js            layer 3: presentation only (textContent, no innerHTML)
tests/cases.js       shared test inputs T1–T8 (+ 10 extra boundary cases), fixed test clock
tests/run-tests.mjs  CLI runner (exit 1 on failure)
```

Run the tests (Node 18+, zero dependencies):

```bash
npm test          # TZ=Asia/Qyzylorda node tests/run-tests.mjs
```

Result: **8/8 required tests pass, 10/10 extra boundary cases pass.**
Run locally in a browser: `python3 -m http.server` then open `http://localhost:8000/`.

## Low-code structure (Appsmith)

Widgets: `StartPicker` (DatePicker), `DurationInput` (Input + platform validation), `BlockedSwitch` (Switch),
`CheckBtn` → `{{Rules.check()}}`, `ResultText`, `BookingsTable` (read-only), `RunTestsBtn` → `{{Rules.runTests()}}`, `TestsTable`.
One JS Object (`Rules`) holds the fictional bookings and the overlap rule — the only place a script was necessary.

All data is fictional. AI assistance: Claude (Anthropic), model Claude Opus 5.5 (`claude-opus-5-5`).
