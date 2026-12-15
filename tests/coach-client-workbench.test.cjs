const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

const source = fs.readFileSync(new URL('../coach-app/js/coach-client-workbench-v1.js', `file://${__filename}`), 'utf8');
const sandbox = { window: {}, document: { readyState: 'complete', getElementById() { return null; } }, localStorage: { getItem() { return '[]'; } }, Date, Set, Array, String, JSON, Math };
vm.runInNewContext(source, sandbox);
const filterClients = sandbox.window.CSHClientWorkbench.filterClients;
const clients = [
  { id: 'a', name: 'أحمد', notes: 'زيادة قوة', membershipStatus: 'نشط', membershipEnd: '2027-01-20' },
  { id: 'b', name: 'سارة', notes: 'خسارة دهون', membershipStatus: 'نشط', membershipEnd: '2026-12-19' },
  { id: 'c', name: 'محمود', membershipStatus: 'منتهي', membershipEnd: '2026-12-01' },
  { id: 'd', name: 'منى', membershipStatus: 'معلق' }
];

test('searches by name or goal notes', () => {
  assert.deepEqual(filterClients(clients, 'قوة', 'all', '2026-12-15').map(x => x.id), ['a']);
});
test('filters memberships nearing expiry in the next seven days', () => {
  assert.deepEqual(filterClients(clients, '', 'soon', '2026-12-15').map(x => x.id), ['b']);
});
test('separates expired and suspended memberships', () => {
  assert.deepEqual(filterClients(clients, '', 'expired', '2026-12-15').map(x => x.id), ['c']);
  assert.deepEqual(filterClients(clients, '', 'suspended', '2026-12-15').map(x => x.id), ['d']);
});
test('keeps active clients and excludes expired/suspended records', () => {
  assert.deepEqual(filterClients(clients, '', 'active', '2026-12-15').map(x => x.id), ['a', 'b']);
});
test('filters by recorded membership type', () => {
  const typed = clients.map((client, i) => ({ ...client, membershipType: i === 0 ? 'شهري' : 'سنوي' }));
  assert.deepEqual(filterClients(typed, '', 'all', '2026-12-15', 'شهري').map(x => x.id), ['a']);
});
