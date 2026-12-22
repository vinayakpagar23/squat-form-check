import { findProperty, hasProperty } from './ast-utils.js';

/** @type {import('eslint').Rule.RuleModule} */
const rule = {
  meta: {
    type: 'problem',
    docs: { description: 'A row lock only means something inside a transaction' },
    schema: [],
    messages: {
      missing:
        'This query takes a lock but has no transaction; the lock would be released at once.',
    },
  },

  create(context) {
    return {
      ObjectExpression(node) {
        if (hasProperty(node, 'lock') && !hasProperty(node, 'transaction')) {
          context.report({ node: findProperty(node, 'lock'), messageId: 'missing' });
        }
      },
    };
  },
};

export default rule;
