import knex, { Knex } from 'knex';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { env } from './env';

const migrationsDir = path.resolve(__dirname, '..', 'migrations');
const requireMigration = createRequire(__filename);

// Em dev as migrations rodam como .ts (ts-node) e em produção como .js compilado.
// O Knex grava o nome do arquivo (com extensão) em knex_migrations, o que faria
// os dois ambientes divergirem. Este migrationSource normaliza o nome para .ts,
// mantendo o histórico consistente independente de onde a migration rodou.
const migrationSource: Knex.MigrationSource<string> = {
  async getMigrations(): Promise<string[]> {
    const files = await fs.promises.readdir(migrationsDir);
    return files.filter((file) => /\.(ts|js)$/.test(file) && !file.endsWith('.d.ts')).sort();
  },
  getMigrationName(migration: string): string {
    return migration.replace(/\.js$/, '.ts');
  },
  async getMigration(migration: string): Promise<Knex.Migration> {
    return requireMigration(path.join(migrationsDir, migration));
  },
};

const baseConfig: Knex.Config = {
  client: 'pg',
  connection: {
    host: env.db.host,
    port: env.db.port,
    user: env.db.user,
    password: env.db.password,
    database: env.db.name,
  },
  pool: { min: 2, max: 10 },
  // Somente migrationSource: o Knex ignora essa opção se directory/extension
  // estiverem presentes. O CLI (migrate:make) usa directory via knexfile.ts.
  migrations: {
    migrationSource,
  },
};

export const knexConfig: Record<string, Knex.Config> = {
  development: baseConfig,
  // Compose/Docker usa NODE_ENV=production; mesma connection via env vars.
  production: baseConfig,
  test: {
    ...baseConfig,
    connection: {
      host: env.db.host,
      port: env.db.port,
      user: env.db.user,
      password: env.db.password,
      database: `${env.db.name}_test`,
    },
  },
};

export const db = knex(knexConfig[env.nodeEnv] ?? knexConfig.development);
