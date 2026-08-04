import path from 'node:path';
import { Knex } from 'knex';
import { knexConfig } from './src/config/database';

// O CLI do Knex (migrate:make/migrate:latest) precisa de directory/extension,
// que não podem coexistir com migrationSource na mesma config.
const cliConfig: Record<string, Knex.Config> = Object.fromEntries(
  Object.entries(knexConfig).map(([envName, config]) => [
    envName,
    {
      ...config,
      migrations: {
        directory: path.resolve(__dirname, 'src', 'migrations'),
        extension: 'ts',
      },
    },
  ]),
);

export default cliConfig;
