import { db } from '../config/database';
import { logger } from '../config/logger';

async function main() {
  const [batch, migrations] = await db.migrate.latest();
  if (migrations.length === 0) {
    logger.info('Migrations já estão atualizadas');
  } else {
    logger.info(`Batch ${batch} executado`, { migrations });
  }
  await db.destroy();
}

main().catch(async (err) => {
  logger.error('Falha ao executar migrations', { error: (err as Error).message });
  await db.destroy();
  process.exit(1);
});
