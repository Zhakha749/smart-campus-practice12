export default {
	// Fictional data only. Same three bookings as the code-based solution (local time UTC+05:00).
	bookings: [
		{ id: 'BK-001', title: 'Algorithms lecture (fictional)', start: '2026-12-15T09:00:00+05:00', end: '2026-12-15T10:30:00+05:00' },
		{ id: 'BK-002', title: 'Study group A (fictional)', start: '2026-12-15T11:00:00+05:00', end: '2026-12-15T12:00:00+05:00' },
		{ id: 'BK-003', title: 'Project defence (fictional)', start: '2026-12-15T14:00:00+05:00', end: '2026-12-15T16:00:00+05:00' }
	],
	MAX_DURATION: 120,
	TEST_NOW: '2026-11-29T22:00:00+05:00',

	// Deterministic rule (no widget access): same contract as the code-based engine.
	evaluate (startValue, durationValue, blocked, nowValue) {
		const start = startValue ? new Date(startValue) : null;
		if (!start || isNaN(start.getTime())) {
			return { available: false, reasonCode: 'ERR_START_INVALID', message: 'Please enter a valid start date and time.' };
		}
		if (!(start.getTime() > new Date(nowValue).getTime())) {
			return { available: false, reasonCode: 'ERR_START_NOT_FUTURE', message: 'Start time must be in the future. Please choose a later date or time.' };
		}
		const raw = typeof durationValue === 'string' ? durationValue.trim() : durationValue;
		const d = Number(raw);
		if (raw === '' || raw === null || raw === undefined || !Number.isInteger(d)) {
			return { available: false, reasonCode: 'ERR_DURATION_INVALID', message: 'Duration must be a whole number of minutes.' };
		}
		if (d <= 0 || d > this.MAX_DURATION) {
			return { available: false, reasonCode: 'ERR_DURATION_RANGE', message: 'Duration must be greater than 0 and at most 120 minutes.' };
		}
		if (blocked === true) {
			return { available: false, reasonCode: 'UNAVAILABLE_BLOCKED', message: 'Unavailable: the room is blocked (e.g. maintenance) and cannot be booked.' };
		}
		const s = start.getTime();
		const e = s + d * 60000;
		const c = this.bookings.find(b => s < new Date(b.end).getTime() && e > new Date(b.start).getTime());
		if (c) {
			return { available: false, reasonCode: 'UNAVAILABLE_OVERLAP', message: 'Unavailable: overlaps existing booking ' + c.id + ' (' + c.start.slice(11, 16) + '-' + c.end.slice(11, 16) + ' on ' + c.start.slice(0, 10) + ').' };
		}
		return { available: true, reasonCode: 'OK_AVAILABLE', message: 'Available: the room is free for the selected interval.' };
	},

	// Button handler: reads widgets, stores the decision, never writes to bookings.
	check () {
		const r = this.evaluate(StartPicker.selectedDate, DurationInput.text, BlockedSwitch.isSwitchedOn, new Date());
		storeValue('result', r, false);
		return r;
	},

	// Shared T1-T8 inputs with a fixed test clock.
	runTests () {
		const before = JSON.stringify(this.bookings);
		const cases = [
			['T1', 'Valid free interval', '2026-12-15T12:00:00+05:00', 60, false, 'OK_AVAILABLE'],
			['T2', 'Overlap with existing booking', '2026-12-15T10:00:00+05:00', 60, false, 'UNAVAILABLE_OVERLAP'],
			['T3', 'Blocked room', '2026-12-15T12:00:00+05:00', 60, true, 'UNAVAILABLE_BLOCKED'],
			['T4', 'Duration = 0', '2026-12-15T12:00:00+05:00', 0, false, 'ERR_DURATION_RANGE'],
			['T5', 'Duration = 121 minutes', '2026-12-15T12:00:00+05:00', 121, false, 'ERR_DURATION_RANGE'],
			['T6', 'Past start time', '2026-11-28T10:00:00+05:00', 60, false, 'ERR_START_NOT_FUTURE'],
			['T7', 'Adjacent non-overlapping interval', '2026-12-15T10:30:00+05:00', 30, false, 'OK_AVAILABLE']
		];
		const rows = cases.map(c => {
			const r = this.evaluate(c[2], c[3], c[4], this.TEST_NOW);
			return { id: c[0], name: c[1], expected: c[5], observed: r.reasonCode, result: r.reasonCode === c[5] ? 'PASS' : 'FAIL' };
		});
		const unchanged = JSON.stringify(this.bookings) === before;
		rows.push({ id: 'T8', name: 'Booking data unchanged after checks', expected: 'unchanged', observed: unchanged ? 'identical' : 'changed', result: unchanged ? 'PASS' : 'FAIL' });
		storeValue('tests', rows, false);
		return rows;
	}
}
