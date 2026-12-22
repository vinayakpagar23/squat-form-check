import { calledMethod, hasProperty } from './ast-utils.js';

// Position of the options argument for each Sequelize write method.
const OPTIONS_INDEX = {
  create: 1,
  bulkCreate: 1,
  update: 1,
  upsert: 1,
  increment: 1,
  decrement: 1,
  findOrCreate: 0,
  destroy: 0,
  save: 0,
  restore: 0,
};

/** @type {import('eslint').Rule.RuleModule} */
const rule = {
  meta: {
    type: 'problem',
    docs: { description: 'Repository writes must run inside the caller transaction' },
    schema: [],
    messages: {
      missing: '{{method}}() must pass { transaction } so it runs inside the service transaction.',
      notInline:
        '{{method}}() options must be an object literal that includes transaction, so this can be checked.',
    },
  },

  create(context) {
    return {
      CallExpression(node) {
        const method = calledMethod(node);
        if (!method || !Object.hasOwn(OPTIONS_INDEX, method)) return;

        const options = node.arguments[OPTIONS_INDEX[method]];
        if (!options) {
          context.report({ node, messageId: 'missing', data: { method } });
        } else if (options.type !== 'ObjectExpression') {
          context.report({ node: options, messageId: 'notInline', data: { method } });
        } else if (!hasProperty(options, 'transaction')) {
          context.report({ node: options, messageId: 'missing', data: { method } });
        }
      },
    };
  },
};

export default rule;
