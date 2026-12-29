const pool = require('../db/pool');

/**
 * Pure check: does a ClickUp task match any of the "important" rules?
 *
 * @param {Object} task - Full task object from ClickUp API
 * @param {{rule_type: string, rule_value: string}[]} rules
 * @returns {boolean}
 */
function matchesRules(task, rules) {
  for (const rule of rules) {
    const value = rule.rule_value.toLowerCase();

    if (rule.rule_type === 'priority') {
      if (task.priority?.priority?.toLowerCase() === value) return true;
    }

    if (rule.rule_type === 'tag') {
      const tags = (task.tags || []).map((t) => t.name?.toLowerCase());
      if (tags.includes(value)) return true;
    }

    if (rule.rule_type === 'custom_field') {
      const field = (task.custom_fields || []).find((f) => f.name?.toLowerCase() === value);
      if (field && (field.value === true || field.value === 'true' || field.value === '1')) return true;
    }
  }
  return false;
}

/**
 * Checks whether a ClickUp task qualifies as "important"
 * based on rules stored in the important_rules table.
 *
 * @param {Object} task - Full task object from ClickUp API
 * @returns {Promise<boolean>}
 */
async function isImportant(task) {
  const { rows: rules } = await pool.query('SELECT rule_type, rule_value FROM important_rules');
  return matchesRules(task, rules);
}

module.exports = { isImportant, matchesRules };
