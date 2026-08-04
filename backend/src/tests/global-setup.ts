import knex from 'knex';
import { knexConfig } from '../config/database';
import { env } from '../config/env';

const TEST_DB = `${env.db.name}_test`;

export default async function globalSetup(): Promise<void> {
  const admin = knex({
    client: 'pg',
    connection: {
      host: env.db.host,
      port: env.db.port,
      user: env.db.user,
      password: env.db.password,
      database: 'postgres',
    },
  });

  try {
    const existe = await admin
      .select(admin.raw('1'))
      .from('pg_database')
      .where({ datname: TEST_DB })
      .first();
    if (!existe) {
      await admin.raw(`CREATE DATABASE ${TEST_DB}`);
    }
  } finally {
    await admin.destroy();
  }

  const testDb = knex(knexConfig.test);
  try {
    await testDb.migrate.latest();
  } finally {
    await testDb.destroy();
  }
}
