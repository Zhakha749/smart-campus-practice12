// Layer 3 — presentation only. All rendering uses textContent (no innerHTML) to avoid XSS.
import { ROOM, BOOKINGS } from './data.js';
import { checkAvailability, ENGINE_VERSION } from './engine.js';
import { runSuite } from '../tests/runner.js';

const $ = (id) => document.getElementById(id);
const cell = (tr, text) => { const td = document.createElement('td'); td.textContent = text; tr.appendChild(td); return td; };

$('version').textContent = 'v' + ENGINE_VERSION;
$('room-name').textContent = ROOM.name;

for (const b of BOOKINGS) {
  const tr = document.createElement('tr');
  cell(tr, b.id); cell(tr, b.start.slice(0, 10)); cell(tr, `${b.start.slice(11)}–${b.end.slice(11)}`); cell(tr, b.title);
  $('bookings').appendChild(tr);
}

$('check-form').addEventListener('submit', (ev) => {
  ev.preventDefault();
  const res = checkAvailability({
    start: $('start').value,
    durationMin: $('duration').value,
    blocked: $('blocked').checked,
  }, BOOKINGS, new Date());
  const isError = res.reasonCode.startsWith('ERR_');
  const box = $('result');
  box.hidden = false;
  box.className = 'result ' + (res.available ? 'ok' : isError ? 'warn' : 'bad');
  $('result-title').textContent = res.available ? 'Available' : isError ? 'Invalid input' : 'Unavailable';
  $('result-msg').textContent = res.message;
  $('result-code').textContent = `available=${res.available} · reason=${res.reasonCode}`;
});

$('run-tests').addEventListener('click', () => {
  const r = runSuite(BOOKINGS);
  const tbody = $('t-table').querySelector('tbody');
  tbody.replaceChildren();
  for (const x of r.required) {
    const tr = document.createElement('tr');
    cell(tr, x.id); cell(tr, x.name);
    cell(tr, x.expected.reasonCode ?? 'unchanged');
    cell(tr, x.observed.reasonCode ?? x.observed.message);
    const td = cell(tr, x.pass ? 'PASS' : 'FAIL'); td.className = x.pass ? 'pass' : 'fail';
    tbody.appendChild(tr);
  }
  $('t-table').hidden = false;
  $('t-summary').textContent = `${r.passed}/${r.total} required tests passed · extra boundary cases ${r.extraPassed}/${r.extraTotal} · test clock ${r.now}`;
});
