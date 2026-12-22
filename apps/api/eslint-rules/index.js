import lockNeedsTransaction from './lock-needs-transaction.js';
import noRawQuery from './no-raw-query.js';
import repositoryWriteNeedsTransaction from './repository-write-needs-transaction.js';
import sequelizeTablePrefix from './sequelize-table-prefix.js';

export default {
  meta: { name: 'local' },
  rules: {
    'lock-needs-transaction': lockNeedsTransaction,
    'no-raw-query': noRawQuery,
    'repository-write-needs-transaction': repositoryWriteNeedsTransaction,
    'sequelize-table-prefix': sequelizeTablePrefix,
  },
};
