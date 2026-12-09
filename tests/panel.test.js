import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mealPlan, nextDate, relativeDay, ageText, streak, buildICS, addDays, validateBackup, parseDay } from '../src/panel/logic.js';

test('öğün planı: toplam korunur, kalan gramlar ilk öğünlere', () => {
  const r = mealPlan({ daily: 250, count: 3, first: '08:00', last: '20:00' });
  assert.ok(r.ok);
  assert.deepEqual(r.meals.map((m) => m.grams), [84, 83, 83]);
  assert.equal(r.meals.reduce((s, m) => s + m.grams, 0), 250);
  assert.deepEqual(r.meals.map((m) => m.time), ['08:00', '14:00', '20:00']);
});
test('öğün planı: tek öğün ve hatalı girişler', () => {
  assert.deepEqual(mealPlan({ daily: 60, count: 1, first: '09:30', last: '09:30' }).meals, [{ time: '09:30', grams: 60 }]);
  assert.equal(mealPlan({ daily: 0, count: 2 }).ok, false);
  assert.equal(mealPlan({ daily: 100, count: 9 }).ok, false);
  assert.equal(mealPlan({ daily: 100, count: 2, first: '19:00', last: '08:00' }).ok, false);
});
test('tekrar tarihleri: ay sonu ve artık yıl', () => {
  assert.equal(nextDate('2026-01-31', 'month'), '2026-02-28');
  assert.equal(nextDate('2028-02-29', 'year'), '2029-02-28');
  assert.equal(nextDate('2026-11-15', 'quarter'), '2027-02-15');
  assert.equal(nextDate('2026-12-29', 'week'), '2027-01-05');
  assert.equal(nextDate('2026-12-29', 'none'), null);
});
test('göreli gün metni', () => {
  assert.equal(relativeDay('2026-12-09', '2026-12-09'), 'Bugün');
  assert.equal(relativeDay('2026-12-10', '2026-12-09'), 'Yarın');
  assert.equal(relativeDay('2026-12-14', '2026-12-09'), '5 gün sonra');
  assert.equal(relativeDay('2026-12-06', '2026-12-09'), '3 gün gecikti');
});
test('yaş metni', () => {
  assert.equal(ageText('2024-09-09', '2026-12-09'), '2 yaş 3 ay');
  assert.equal(ageText('2026-07-01', '2026-12-09'), '5 aylık');
  assert.equal(ageText('2026-11-20', '2026-12-09'), '2 haftalık');
  assert.equal(ageText('2027-01-01', '2026-12-09'), '');
});
test('seri: bugün bitmemişse dünden sayar', () => {
  const done = new Set(['2026-12-06', '2026-12-07', '2026-12-08']);
  assert.equal(streak((k) => done.has(k), '2026-12-09'), 3);
  done.add('2026-12-09');
  assert.equal(streak((k) => done.has(k), '2026-12-09'), 4);
  assert.equal(streak(() => false, '2026-12-09'), 0);
});
test('ics: tüm gün etkinliği, tekrar kuralı, kaçış ve CRLF', () => {
  const ics = buildICS([{ id: 'r1', title: 'Aşı; kuduz, yıllık', date: '2026-12-20', repeat: 'year', petName: 'Pamuk' }], new Date('2026-12-09T10:00:00Z'));
  assert.ok(ics.startsWith('BEGIN:VCALENDAR\r\n'));
  assert.ok(ics.includes('DTSTART;VALUE=DATE:20261220'));
  assert.ok(ics.includes('DTEND;VALUE=DATE:20261221'));
  assert.ok(ics.includes('RRULE:FREQ=YEARLY'));
  assert.ok(ics.includes('SUMMARY:Aşı\; kuduz\\, yıllık · Pamuk'));
  assert.ok(ics.trimEnd().endsWith('END:VCALENDAR'));
  for (const line of ics.split('\r\n')) assert.ok(new TextEncoder().encode(line).length <= 75, 'satır katlanmış');
});
test('yardımcılar ve yedek doğrulama', () => {
  assert.equal(addDays('2026-12-31', 1), '2027-01-01');
  assert.equal(parseDay('2026-02-30'), null);
  assert.throws(() => validateBackup({ app: 'baska' }), /Pati Paneli yedeği değil/);
  assert.throws(() => validateBackup({ app: 'pati-paneli', data: { pets: [{ id: 'x', name: 'A', species: 'kus' }], reminders: [], logs: {} } }), /geçersiz/);
  const ok = validateBackup({ app: 'pati-paneli', data: { pets: [{ id: 'x', name: 'A', species: 'kedi' }], reminders: [], logs: {} } });
  assert.equal(ok.pets.length, 1);
});
