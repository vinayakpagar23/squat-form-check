import rule from './no-raw-query.js';
import { ruleTester } from './rule-tester.js';

ruleTester.run('no-raw-query', rule, {
  valid: [
    'Analysis.findAll({ where: { status } });',
    'db.query(x);',
    "import { Op } from 'sequelize';",
    "import { QueryTypes } from 'some-other-lib';",
  ],
  invalid: [
    { code: "sequelize.query('SELECT 1');", errors: [{ messageId: 'rawCall' }] },
    { code: "this.sequelize.query('SELECT 1');", errors: [{ messageId: 'rawCall' }] },
    { code: "Sequelize.literal('NOW()');", errors: [{ messageId: 'rawCall' }] },
    { code: "queryInterface.sequelize.query('x');", errors: [{ messageId: 'rawCall' }] },
    { code: "import { QueryTypes } from 'sequelize';", errors: [{ messageId: 'rawImport' }] },
    { code: "import { literal } from 'sequelize';", errors: [{ messageId: 'rawImport' }] },
  ],
});
