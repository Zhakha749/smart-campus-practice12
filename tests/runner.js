// Environment-independent test runner (used by Node CLI and by the in-browser panel).
import { checkAvailability } from '../src/engine.js';
import { parseLocalDateTime } from '../src/validation.js';
import { CASES, EXTRA_CASES, TEST_NOW } from './cases.js';

export function runSuite(bookings) {
  const now = parseLocalDateTime(TEST_NOW);
  const before = JSON.stringify(bookings);
  const run = (c) => {
    const observed = checkAvailability(c.input, bookings, now);
    const pass = observed.available === c.expected.available && observed.reasonCode === c.expected.reasonCode;
    return { id: c.id, name: c.name, input: c.input, expected: c.expected, observed, pass };
  };
  const required = CASES.filter((c) => c.input).map(run);
  const extra = EXTRA_CASES.map(run);
  const after = JSON.stringify(bookings);
  const unchanged = before === after;
  required.push({
    id: 'T8', name: 'Booking data unchanged after checks', input: null,
    expected: { unchanged: true },
    observed: { unchanged, message: unchanged ? `Identical (${bookings.length} bookings, ${before.length} bytes before and after)` : 'Bookings changed!' },
    pass: unchanged,
  });
  return { now: TEST_NOW, required, extra,
    passed: required.filter((r) => r.pass).length, total: required.length,
    extraPassed: extra.filter((r) => r.pass).length, extraTotal: extra.length };
}
