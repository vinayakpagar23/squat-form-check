import rule from './lock-needs-transaction.js';
import { ruleTester } from './rule-tester.js';

ruleTester.run('lock-needs-transaction', rule, {
  valid: [
    'Analysis.findByPk(id, { lock: transaction.LOCK.UPDATE, transaction });',
    'Analysis.findAll({ where, lock: true, skipLocked: true, transaction: tx });',
    'Analysis.findByPk(id);',
  ],
  invalid: [
    {
      code: 'Analysis.findByPk(id, { lock: Transaction.LOCK.UPDATE });',
      errors: [{ messageId: 'missing' }],
    },
  ],
});
