import type { Knex } from 'knex';

export async function up(knex: Knex): Promise<void> {
  await knex.schema.createTable('observacoes', (table) => {
    table.increments('id').primary();
    table
      .integer('ideia_id')
      .unsigned()
      .notNullable()
      .references('id')
      .inTable('ideias')
      .onDelete('CASCADE');
    table.date('data_observacao').notNullable();
    table.text('observacao').notNullable();
    table.string('re_responsavel_avaliacao').notNullable();
    table.timestamp('created_at', { useTz: true }).notNullable().defaultTo(knex.fn.now());
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTableIfExists('observacoes');
}
