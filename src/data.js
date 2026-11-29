// Fictional data only — no real people, rooms or production database.
// Frozen so that no check can modify the existing bookings (AC5 / T8).

export const ROOM = Object.freeze({
  id: 'SC-ROOM-204',
  name: 'Smart Campus Room 204 (fictional)',
  blockedByDefault: false,
});

export const MAX_DURATION_MIN = 120;

/** Existing bookings. Times are local time (Asia/Qyzylorda, UTC+05:00). */
export const BOOKINGS = Object.freeze([
  Object.freeze({ id: 'BK-001', title: 'Algorithms lecture (fictional)', start: '2026-12-15T09:00', end: '2026-12-15T10:30' }),
  Object.freeze({ id: 'BK-002', title: 'Study group A (fictional)',      start: '2026-12-15T11:00', end: '2026-12-15T12:00' }),
  Object.freeze({ id: 'BK-003', title: 'Project defence (fictional)',    start: '2026-12-15T14:00', end: '2026-12-15T16:00' }),
]);
