// Shared test inputs — fixed before the low-code implementation and reused unchanged
// for BOTH the code-based and the low-code solution. Fixed clock keeps results reproducible.
export const TEST_NOW = '2026-11-29T22:00';

export const CASES = [
  { id: 'T1', name: 'Valid free interval',                 input: { start: '2026-12-15T12:00', durationMin: 60,  blocked: false }, expected: { available: true,  reasonCode: 'OK_AVAILABLE' } },
  { id: 'T2', name: 'Overlap with existing booking',       input: { start: '2026-12-15T10:00', durationMin: 60,  blocked: false }, expected: { available: false, reasonCode: 'UNAVAILABLE_OVERLAP' } },
  { id: 'T3', name: 'Blocked room',                        input: { start: '2026-12-15T12:00', durationMin: 60,  blocked: true  }, expected: { available: false, reasonCode: 'UNAVAILABLE_BLOCKED' } },
  { id: 'T4', name: 'Duration = 0',                        input: { start: '2026-12-15T12:00', durationMin: 0,   blocked: false }, expected: { available: false, reasonCode: 'ERR_DURATION_RANGE' } },
  { id: 'T5', name: 'Duration = 121 minutes',              input: { start: '2026-12-15T12:00', durationMin: 121, blocked: false }, expected: { available: false, reasonCode: 'ERR_DURATION_RANGE' } },
  { id: 'T6', name: 'Past start time',                     input: { start: '2026-11-28T10:00', durationMin: 60,  blocked: false }, expected: { available: false, reasonCode: 'ERR_START_NOT_FUTURE' } },
  { id: 'T7', name: 'Adjacent non-overlapping interval',   input: { start: '2026-12-15T10:30', durationMin: 30,  blocked: false }, expected: { available: true,  reasonCode: 'OK_AVAILABLE' } },
  // T8 is evaluated by the runner: bookings must be identical before and after T1–T7.
  { id: 'T8', name: 'Booking data unchanged after checks', input: null, expected: { unchanged: true } },
];

// Extra boundary / robustness cases (not part of the 8 required, reported separately).
export const EXTRA_CASES = [
  { id: 'X1', name: 'Duration = 120 (upper boundary)',  input: { start: '2026-12-15T16:00', durationMin: 120, blocked: false }, expected: { available: true,  reasonCode: 'OK_AVAILABLE' } },
  { id: 'X2', name: 'Duration = 1 (lower boundary)',    input: { start: '2026-12-15T12:00', durationMin: 1,   blocked: false }, expected: { available: true,  reasonCode: 'OK_AVAILABLE' } },
  { id: 'X3', name: 'Ends exactly when BK-003 starts',  input: { start: '2026-12-15T13:00', durationMin: 60,  blocked: false }, expected: { available: true,  reasonCode: 'OK_AVAILABLE' } },
  { id: 'X4', name: 'Fully contains BK-002',            input: { start: '2026-12-15T10:45', durationMin: 90,  blocked: false }, expected: { available: false, reasonCode: 'UNAVAILABLE_OVERLAP' } },
  { id: 'X5', name: 'Empty start time',                 input: { start: '',                 durationMin: 60,  blocked: false }, expected: { available: false, reasonCode: 'ERR_START_INVALID' } },
  { id: 'X6', name: 'Impossible date 2026-02-30',       input: { start: '2026-02-30T10:00', durationMin: 60,  blocked: false }, expected: { available: false, reasonCode: 'ERR_START_INVALID' } },
  { id: 'X7', name: 'Non-numeric duration "abc"',       input: { start: '2026-12-15T12:00', durationMin: 'abc', blocked: false }, expected: { available: false, reasonCode: 'ERR_DURATION_INVALID' } },
  { id: 'X8', name: 'Fractional duration 30.5',         input: { start: '2026-12-15T12:00', durationMin: 30.5, blocked: false }, expected: { available: false, reasonCode: 'ERR_DURATION_INVALID' } },
  { id: 'X9', name: 'Script payload as start (XSS probe)', input: { start: '<img src=x onerror=alert(1)>', durationMin: 60, blocked: false }, expected: { available: false, reasonCode: 'ERR_START_INVALID' } },
  { id: 'X10', name: 'Start = now (not strictly future)', input: { start: '2026-11-29T22:00', durationMin: 30, blocked: false }, expected: { available: false, reasonCode: 'ERR_START_NOT_FUTURE' } },
];
