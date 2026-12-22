import { findProperty, stringValue } from './ast-utils.js';

const VALID_TABLE = /^(mst|tr|audit)_[a-z0-9_]*[a-z0-9]$/;

const isValidTable = (name) => VALID_TABLE.test(name) && !name.includes('__');

/** @type {import('eslint').Rule.RuleModule} */
const rule = {
  meta: {
    type: 'problem',
    docs: { description: 'Table names must be snake_case and start with mst_, tr_ or audit_' },
    schema: [],
    messages: {
      invalidTable:
        "Table '{{name}}' must be snake_case and start with mst_, tr_ or audit_ (for example tr_analysis).",
    },
  },

  create(context) {
    const check = (node) => {
      const name = stringValue(node);
      if (name !== undefined && !isValidTable(name)) {
        context.report({ node, messageId: 'invalidTable', data: { name } });
      }
    };

    return {
      Decorator(node) {
        const { expression } = node;
        if (expression.type !== 'CallExpression' || expression.callee.name !== 'Table') return;
        check(findProperty(expression.arguments[0], 'tableName')?.value);
      },

      'CallExpression[callee.property.name="createTable"]'(node) {
        const [target] = node.arguments;
        check(
          target?.type === 'ObjectExpression' ? findProperty(target, 'tableName')?.value : target,
        );
      },
    };
  },
};

export default rule;
