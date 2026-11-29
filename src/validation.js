// Layer 1 — input validation (AC1, AC2, AC6). Pure functions, no DOM access.
import { MAX_DURATION_MIN } from './data.js';

const DATETIME_RE = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})$/;

/**
 * Parses a "YYYY-MM-DDTHH:MM" local date-time string (the format produced by
 * <input type="datetime-local">). Returns a Date or null when the value is not
 * a real calendar date/time (e.g. 2026-02-30T10:00 or free text).
 */
export function parseLocalDateTime(value) {
  if (typeof value !== 'string') return null;
  const m = DATETIME_RE.exec(value.trim());
  if (!m) return null;
  const [, y, mo, d, h, mi] = m.map(Number);
  const date = new Date(y, mo - 1, d, h, mi, 0, 0);
  const roundTrip =
    date.getFullYear() === y && date.getMonth() === mo - 1 && date.getDate() === d &&
    date.getHours() === h && date.getMinutes() === mi;
  return roundTrip ? date : null;
}

/**
 * Validates the raw request. Returns { ok: true, start, durationMin } or
 * { ok: false, reasonCode, message }.
 */
export function validateRequest({ start, durationMin }, now) {
  const startDate = parseLocalDateTime(start);
  if (!startDate) {
    return { ok: false, reasonCode: 'ERR_START_INVALID',
      message: 'Please enter a valid start date and time (YYYY-MM-DD HH:MM).' };
  }
  if (!(startDate.getTime() > now.getTime())) {
    return { ok: false, reasonCode: 'ERR_START_NOT_FUTURE',
      message: 'Start time must be in the future. Please choose a later date or time.' };
  }

  const raw = typeof durationMin === 'string' ? durationMin.trim() : durationMin;
  if (raw === '' || raw === null || raw === undefined) {
    return { ok: false, reasonCode: 'ERR_DURATION_INVALID',
      message: 'Please enter a duration in whole minutes.' };
  }
  const duration = Number(raw);
  if (!Number.isFinite(duration) || !Number.isInteger(duration)) {
    return { ok: false, reasonCode: 'ERR_DURATION_INVALID',
      message: 'Duration must be a whole number of minutes.' };
  }
  if (duration <= 0 || duration > MAX_DURATION_MIN) {
    return { ok: false, reasonCode: 'ERR_DURATION_RANGE',
      message: `Duration must be greater than 0 and at most ${MAX_DURATION_MIN} minutes.` };
  }
  return { ok: true, start: startDate, durationMin: duration };
}
