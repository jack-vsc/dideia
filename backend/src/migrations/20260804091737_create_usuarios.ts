import type { Knex } from 'knex';

export async function up(knex: Knex): Promise<void> {
  await knex.schema.createTable('usuarios', (table) => {
    // PK string no formato RE + 6 dígitos (ex: RE000123).
    table.string('re').primary();
    table.timestamp('created_at').notNullable().defaultTo(knex.fn.now());
    table.check("re ~ '^RE[0-9]{6}$'", [], 'usuarios_re_formato_check');
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTableIfExists('usuarios');
}
