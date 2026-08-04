import type { Knex } from 'knex';

/**
 * Passa data_observacao e data_classificacao de DATE para TIMESTAMPTZ
 * para gravar data e hora do servidor no momento do registro.
 */
export async function up(knex: Knex): Promise<void> {
  await knex.raw(`
    ALTER TABLE observacoes
      ALTER COLUMN data_observacao TYPE TIMESTAMPTZ
      USING data_observacao::timestamptz;

    ALTER TABLE ideias
      ALTER COLUMN data_classificacao TYPE TIMESTAMPTZ
      USING data_classificacao::timestamptz;
  `);
}

export async function down(knex: Knex): Promise<void> {
  await knex.raw(`
    ALTER TABLE observacoes
      ALTER COLUMN data_observacao TYPE DATE
      USING data_observacao::date;

    ALTER TABLE ideias
      ALTER COLUMN data_classificacao TYPE DATE
      USING data_classificacao::date;
  `);
}
