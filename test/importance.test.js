const test = require('node:test');
const assert = require('node:assert/strict');
const { matchesRules } = require('../src/filters/importance');

const rules = [
  { rule_type: 'priority', rule_value: 'urgent' },
  { rule_type: 'tag', rule_value: 'important' },
  { rule_type: 'custom_field', rule_value: 'telegram_notify' },
];

test('urgent priority is important (case-insensitive)', () => {
  assert.equal(matchesRules({ priority: { priority: 'Urgent' } }, rules), true);
});

test('matching tag is important', () => {
  assert.equal(matchesRules({ tags: [{ name: 'IMPORTANT' }] }, rules), true);
});

test('custom field flag accepts true, "true" and "1"', () => {
  for (const value of [true, 'true', '1']) {
    assert.equal(matchesRules({ custom_fields: [{ name: 'telegram_notify', value }] }, rules), true);
  }
});

test('custom field set to false is not important', () => {
  assert.equal(matchesRules({ custom_fields: [{ name: 'telegram_notify', value: false }] }, rules), false);
});

test('plain task without priority, tags or fields is not important', () => {
  assert.equal(matchesRules({}, rules), false);
  assert.equal(matchesRules({ priority: { priority: 'low' }, tags: [{ name: 'misc' }] }, rules), false);
});

test('no rules means nothing is important', () => {
  assert.equal(matchesRules({ priority: { priority: 'urgent' } }, []), false);
});
