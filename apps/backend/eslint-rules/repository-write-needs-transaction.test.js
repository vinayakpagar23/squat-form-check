import rule from './repository-write-needs-transaction.js';
import { ruleTester } from './rule-tester.js';

ruleTester.run('repository-write-needs-transaction', rule, {
  valid: [
    'Analysis.create(values, { transaction });',
    'Analysis.bulkCreate(rows, { transaction: tx, returning: true });',
    'Analysis.update(values, { where: { id }, transaction });',
    'Analysis.destroy({ where: { id }, transaction });',
    'row.save({ transaction });',
    'Analysis.findOrCreate({ where: { key }, defaults, transaction });',
    'Analysis.findAll({ where: { id } });',
  ],
  invalid: [
    { code: 'Analysis.create(values);', errors: [{ messageId: 'missing' }] },
    { code: 'Analysis.update(values, { where: { id } });', errors: [{ messageId: 'missing' }] },
    { code: 'Analysis.destroy({ where: { id } });', errors: [{ messageId: 'missing' }] },
    { code: 'row.save();', errors: [{ messageId: 'missing' }] },
    { code: 'Analysis.create(values, options);', errors: [{ messageId: 'notInline' }] },
    { code: 'row.increment("count", { by: 1 });', errors: [{ messageId: 'missing' }] },
  ],
});
