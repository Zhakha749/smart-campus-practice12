// Layer 2 — deterministic availability rules (AC3, AC4, AC5). Pure functions.
import { parseLocalDateTime } from './validation.js';

/** Half-open interval overlap: [aStart, aEnd) and [bStart, bEnd). Touching ends do NOT overlap. */
export function overlaps(aStart, aEnd, bStart, bEnd) {
  return aStart < bEnd && aEnd > bStart;
}

/** Returns the first conflicting booking or null. Never mutates `bookings`. */
export function findConflict(start, durationMin, bookings) {
  const s = start.getTime();
  const e = s + durationMin * 60_000;
  for (const b of bookings) {
    const bs = parseLocalDateTime(b.start).getTime();
    const be = parseLocalDateTime(b.end).getTime();
    if (overlaps(s, e, bs, be)) return b;
  }
  return null;
}

/** Decides availability for an already-validated request. */
export function decideAvailability({ start, durationMin, blocked }, bookings) {
  if (blocked === true) {
    return { available: false, reasonCode: 'UNAVAILABLE_BLOCKED',
      message: 'Unavailable: the room is blocked (e.g. maintenance) and cannot be booked.' };
  }
  const conflict = findConflict(start, durationMin, bookings);
  if (conflict) {
    return { available: false, reasonCode: 'UNAVAILABLE_OVERLAP',
      message: `Unavailable: overlaps existing booking ${conflict.id} ` +
               `(${conflict.start.slice(11)}–${conflict.end.slice(11)} on ${conflict.start.slice(0, 10)}).`,
      conflictId: conflict.id };
  }
  return { available: true, reasonCode: 'OK_AVAILABLE',
    message: 'Available: the room is free for the selected interval.' };
}
