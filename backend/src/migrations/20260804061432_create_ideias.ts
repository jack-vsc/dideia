import type { Knex } from 'knex';

export async function up(knex: Knex): Promise<void> {
  await knex.schema.createTable('ideias', (table) => {
    table.increments('id').primary();
    table.string('re_autor').notNullable();
    table.text('o_que_pode_ser_melhorado').notNullable();
    table.text('como_e_feito_hoje').notNullable();
    table.text('como_pode_ser_melhorado').notNullable();
    table.text('qual_beneficio').notNullable();
    table.date('data_registro').notNullable();
    table.date('data_classificacao').nullable();
    table
      .string('resultado_classificacao')
      .nullable()
      .checkIn(['Cancelada', 'Implantada'], 'ideias_resultado_classificacao_check');
    table.text('parecer').nullable();
    table.string('re_responsavel_classificacao').nullable();
    table.timestamps(true, true);
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTableIfExists('ideias');
}
