// Public contract: checkAvailability(input, bookings, now) -> { available, reasonCode, message }
import { validateRequest } from './validation.js';
import { decideAvailability } from './availability.js';

export const ENGINE_VERSION = '1.1.0';

/**
 * @param {{start:string, durationMin:number|string, blocked:boolean}} input
 * @param {ReadonlyArray<{id,start,end}>} bookings
 * @param {Date} now  injected clock so tests are reproducible
 */
export function checkAvailability(input, bookings, now = new Date()) {
  const v = validateRequest(input, now);
  if (!v.ok) return { available: false, reasonCode: v.reasonCode, message: v.message };
  return decideAvailability({ start: v.start, durationMin: v.durationMin, blocked: input.blocked === true }, bookings);
}
