import { ruleTester } from './rule-tester.js';
import rule from './sequelize-table-prefix.js';

const error = { messageId: 'invalidTable' };

ruleTester.run('sequelize-table-prefix', rule, {
  valid: [
    "@Table({ tableName: 'tr_analysis' }) class A {}",
    "@Table({ tableName: 'mst_skill_version' }) class A {}",
    "@Table({ tableName: 'audit_analysis_status_history' }) class A {}",
    "queryInterface.createTable({ tableName: 'tr_analysis_rep', schema: 'app' }, {});",
    "queryInterface.createTable('tr_rate_limit', {});",
    '@Table({ timestamps: true }) class A {}',
  ],
  invalid: [
    { code: "@Table({ tableName: 'analysis' }) class A {}", errors: [error] },
    { code: "@Table({ tableName: 'tr_Analysis' }) class A {}", errors: [error] },
    { code: "@Table({ tableName: 'tr__analysis' }) class A {}", errors: [error] },
    { code: "@Table({ tableName: 'tr_analysis_' }) class A {}", errors: [error] },
    { code: "@Table({ tableName: 'rms_analysis' }) class A {}", errors: [error] },
    { code: "queryInterface.createTable({ tableName: 'analyses' }, {});", errors: [error] },
    { code: "queryInterface.createTable('tr-analysis', {});", errors: [error] },
  ],
});
