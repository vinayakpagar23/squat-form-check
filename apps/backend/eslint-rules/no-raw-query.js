import { calledMethod } from './ast-utils.js';

const RAW_METHODS = new Set(['query', 'literal']);
const RAW_IMPORTS = new Set(['QueryTypes', 'literal']);
const SEQUELIZE_PACKAGES = new Set(['sequelize', 'sequelize-typescript']);

const isSequelizeObject = (node) =>
  (node.type === 'Identifier' && /^sequelize$/i.test(node.name)) ||
  (node.type === 'MemberExpression' &&
    node.property.type === 'Identifier' &&
    node.property.name === 'sequelize');

/** @type {import('eslint').Rule.RuleModule} */
const rule = {
  meta: {
    type: 'problem',
    docs: { description: 'Disallow raw SQL in application code; use model methods' },
    schema: [],
    messages: {
      rawCall:
        'Raw SQL ({{method}}) is not allowed here. Use model methods; raw SQL belongs in database/.',
      rawImport: "'{{name}}' is only for raw SQL. Use model methods instead.",
    },
  },

  create(context) {
    return {
      CallExpression(node) {
        const method = calledMethod(node);
        if (method && RAW_METHODS.has(method) && isSequelizeObject(node.callee.object)) {
          context.report({ node, messageId: 'rawCall', data: { method } });
        }
      },

      ImportDeclaration(node) {
        if (!SEQUELIZE_PACKAGES.has(node.source.value)) return;
        for (const specifier of node.specifiers) {
          if (specifier.type === 'ImportSpecifier' && RAW_IMPORTS.has(specifier.imported.name)) {
            context.report({
              node: specifier,
              messageId: 'rawImport',
              data: { name: specifier.imported.name },
            });
          }
        }
      },
    };
  },
};

export default rule;
