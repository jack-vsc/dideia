import type { Knex } from 'knex';

const RE_VALIDO = /^RE\d{6}$/;
const RE_COM_DIGITOS = /^RE(\d+)$/;

/**
 * Garante um RE no formato RE + 6 dígitos para poder inserir em `usuarios`
 * (que possui check `^RE[0-9]{6}$`) e depois aplicar as FKs.
 */
function normalizarRe(re: string, sinteticos: Map<string, string>, contador: { n: number }): string {
  const trimado = re.trim();
  if (RE_VALIDO.test(trimado)) {
    return trimado;
  }

  const soDigitos = trimado.match(RE_COM_DIGITOS);
  if (soDigitos) {
    const digitos = soDigitos[1];
    // Ex.: RE12345 -> RE012345; se tiver mais de 6 dígitos, usa os 6 últimos.
    const seis = digitos.length >= 6 ? digitos.slice(-6) : digitos.padStart(6, '0');
    return `RE${seis}`;
  }

  // Valores sem o padrão RE+dígitos (ex.: "jackson") → RE sintético estável na migration.
  const existente = sinteticos.get(trimado);
  if (existente) {
    return existente;
  }
  contador.n += 1;
  const sintetico = `RE89${String(contador.n).padStart(4, '0')}`;
  sinteticos.set(trimado, sintetico);
  return sintetico;
}

export async function up(knex: Knex): Promise<void> {
  const sinteticos = new Map<string, string>();
  const contador = { n: 0 };

  const autores = await knex('ideias').select('id', 're_autor');
  const responsaveisClassificacao = await knex('ideias')
    .select('id', 're_responsavel_classificacao')
    .whereNotNull('re_responsavel_classificacao');
  const responsaveisObs = await knex('observacoes').select('id', 're_responsavel_avaliacao');

  // 1) Normaliza REs fora do formato exigido por usuarios.re (dados de teste legados).
  for (const row of autores) {
    const normalizado = normalizarRe(row.re_autor, sinteticos, contador);
    if (normalizado !== row.re_autor) {
      await knex('ideias').where({ id: row.id }).update({ re_autor: normalizado });
    }
  }

  for (const row of responsaveisClassificacao) {
    const atual = row.re_responsavel_classificacao as string;
    const normalizado = normalizarRe(atual, sinteticos, contador);
    if (normalizado !== atual) {
      await knex('ideias')
        .where({ id: row.id })
        .update({ re_responsavel_classificacao: normalizado });
    }
  }

  for (const row of responsaveisObs) {
    const normalizado = normalizarRe(row.re_responsavel_avaliacao, sinteticos, contador);
    if (normalizado !== row.re_responsavel_avaliacao) {
      await knex('observacoes')
        .where({ id: row.id })
        .update({ re_responsavel_avaliacao: normalizado });
    }
  }

  // 2) Reúne os REs atuais (já normalizados) e popula usuarios se ainda não existirem.
  const resAposNormalizacao = new Set<string>();

  const ideiasAtualizadas = await knex('ideias').select(
    're_autor',
    're_responsavel_classificacao',
  );
  for (const row of ideiasAtualizadas) {
    resAposNormalizacao.add(row.re_autor);
    if (row.re_responsavel_classificacao) {
      resAposNormalizacao.add(row.re_responsavel_classificacao);
    }
  }

  const obsAtualizadas = await knex('observacoes').select('re_responsavel_avaliacao');
  for (const row of obsAtualizadas) {
    resAposNormalizacao.add(row.re_responsavel_avaliacao);
  }

  const existentes = await knex('usuarios').select('re');
  const jaCadastrados = new Set(existentes.map((u: { re: string }) => u.re));

  const paraInserir = [...resAposNormalizacao].filter((re) => !jaCadastrados.has(re));
  if (paraInserir.length > 0) {
    await knex('usuarios').insert(paraInserir.map((re) => ({ re })));
  }

  // 3) Constraints de FK — as colunas permanecem string; só referenciam usuarios.re.
  await knex.schema.alterTable('ideias', (table) => {
    table.foreign('re_autor', 'ideias_re_autor_fkey').references('re').inTable('usuarios');
    table
      .foreign('re_responsavel_classificacao', 'ideias_re_responsavel_classificacao_fkey')
      .references('re')
      .inTable('usuarios');
  });

  await knex.schema.alterTable('observacoes', (table) => {
    table
      .foreign('re_responsavel_avaliacao', 'observacoes_re_responsavel_avaliacao_fkey')
      .references('re')
      .inTable('usuarios');
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.alterTable('observacoes', (table) => {
    table.dropForeign(['re_responsavel_avaliacao'], 'observacoes_re_responsavel_avaliacao_fkey');
  });

  await knex.schema.alterTable('ideias', (table) => {
    table.dropForeign(['re_responsavel_classificacao'], 'ideias_re_responsavel_classificacao_fkey');
    table.dropForeign(['re_autor'], 'ideias_re_autor_fkey');
  });
}
