import request from 'supertest';
import { app } from '../app';
import { db } from '../config/database';

const RE_AUTOR = 'RE012345';
const RE_AVALIADOR = 'RE999999';
const RE_CLASSIFICADOR = 'RE888888';
const RE_OBS_1 = 'RE111111';
const RE_OBS_2 = 'RE222222';
const RE_INEXISTENTE = 'RE555555';

const NOME_AUTOR = 'Ana Autor';
const NOME_AVALIADOR = 'Bruno Avaliador';
const NOME_CLASSIFICADOR = 'Carlos Classificador';

const ideiaValida = {
  re_autor: RE_AUTOR,
  o_que_pode_ser_melhorado: 'Processo de aprovação',
  como_e_feito_hoje: 'Por email',
  como_pode_ser_melhorado: 'Workflow no sistema',
  qual_beneficio: 'Rastreabilidade',
};

async function seedUsuarios(): Promise<void> {
  await db('observacoes').del();
  await db('ideias').del();
  await db('usuarios').del();
  await db('usuarios').insert([
    { re: RE_AUTOR, nome: NOME_AUTOR },
    { re: RE_AVALIADOR, nome: NOME_AVALIADOR },
    { re: RE_CLASSIFICADOR, nome: NOME_CLASSIFICADOR },
    { re: RE_OBS_1, nome: 'Obs Um' },
    { re: RE_OBS_2, nome: 'Obs Dois' },
  ]);
}

beforeEach(async () => {
  await seedUsuarios();
});

afterAll(async () => {
  await db.destroy();
});

describe('POST /api/ideias', () => {
  it('cria uma ideia e retorna 201 com o registro completo', async () => {
    const res = await request(app).post('/api/ideias').send(ideiaValida);

    expect(res.status).toBe(201);
    expect(res.body.id).toBeGreaterThan(0);
    expect(res.body.re_autor).toBe(RE_AUTOR);
    expect(res.body.resultado_classificacao).toBeNull();
  });

  it('retorna 400 quando o body é inválido', async () => {
    const res = await request(app).post('/api/ideias').send({ re_autor: RE_AUTOR });

    expect(res.status).toBe(400);
    expect(res.body.message).toBe('Dados inválidos');
    expect(res.body.issues).toBeDefined();
  });

  it('retorna 404 (REInexistenteError) quando re_autor não está em usuarios', async () => {
    const res = await request(app)
      .post('/api/ideias')
      .send({ ...ideiaValida, re_autor: RE_INEXISTENTE });

    expect(res.status).toBe(404);
    expect(res.body.error).toBe('REInexistenteError');
    expect(res.body.message).toContain(RE_INEXISTENTE);

    const total = await db('ideias').count<{ count: string }[]>('* as count');
    expect(Number(total[0].count)).toBe(0);
  });
});

describe('GET /api/ideias', () => {
  it('lista ideias com status derivado "Em avaliação" quando não classificada', async () => {
    const criada = await request(app).post('/api/ideias').send(ideiaValida);

    const res = await request(app).get('/api/ideias');

    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(1);
    expect(res.body[0]).toEqual({
      id: criada.body.id,
      re_autor: RE_AUTOR,
      data_registro: expect.any(String),
      status: 'Em avaliação',
    });
  });
});

describe('PUT /api/ideias/:id', () => {
  it('atualiza apenas os campos editáveis e retorna 200', async () => {
    const criada = await request(app).post('/api/ideias').send(ideiaValida);

    const res = await request(app)
      .put(`/api/ideias/${criada.body.id}`)
      .send({ qual_beneficio: 'Redução de custo' });

    expect(res.status).toBe(200);
    expect(res.body.qual_beneficio).toBe('Redução de custo');
    expect(res.body.o_que_pode_ser_melhorado).toBe('Processo de aprovação');
  });

  it('retorna 400 quando o body não tem nenhum campo editável', async () => {
    const criada = await request(app).post('/api/ideias').send(ideiaValida);

    const res = await request(app)
      .put(`/api/ideias/${criada.body.id}`)
      .send({ re_autor: 'RE00000' });

    expect(res.status).toBe(400);
    expect(res.body.message).toBe('Dados inválidos');
  });

  it('retorna 404 para ideia inexistente', async () => {
    const res = await request(app)
      .put('/api/ideias/999999')
      .send({ qual_beneficio: 'Qualquer' });

    expect(res.status).toBe(404);
  });

  it('retorna 409 quando a ideia já foi classificada', async () => {
    const criada = await request(app).post('/api/ideias').send(ideiaValida);
    await db('ideias').where({ id: criada.body.id }).update({
      data_classificacao: new Date(),
      resultado_classificacao: 'Implantada',
      parecer: 'Aprovada',
      re_responsavel_classificacao: RE_CLASSIFICADOR,
    });

    const res = await request(app)
      .put(`/api/ideias/${criada.body.id}`)
      .send({ qual_beneficio: 'Tentativa de mudança' });

    expect(res.status).toBe(409);
    expect(res.body.error).toBe('IdeiaJaClassificadaError');
    expect(res.body.message).toBe(
      `Ideia ${criada.body.id} já foi classificada e não pode mais ser alterada`,
    );
  });
});

describe('POST /api/ideias/:id/observacoes', () => {
  const observacaoValida = {
    observacao: 'Detalhar melhor o processo atual',
    re_responsavel_avaliacao: RE_AVALIADOR,
  };

  it('registra observação e retorna 201 com data_observacao do servidor', async () => {
    const criada = await request(app).post('/api/ideias').send(ideiaValida);
    const antes = Date.now();

    const res = await request(app)
      .post(`/api/ideias/${criada.body.id}/observacoes`)
      .send(observacaoValida);

    const depois = Date.now();
    expect(res.status).toBe(201);
    expect(res.body.id).toBeGreaterThan(0);
    expect(res.body.ideia_id).toBe(criada.body.id);
    expect(res.body.observacao).toBe('Detalhar melhor o processo atual');
    expect(res.body.data_observacao).toEqual(expect.any(String));
    const gravada = new Date(res.body.data_observacao).getTime();
    expect(gravada).toBeGreaterThanOrEqual(antes - 1000);
    expect(gravada).toBeLessThanOrEqual(depois + 1000);
  });

  it('ignora data_observacao enviada no body e grava a hora do servidor', async () => {
    const criada = await request(app).post('/api/ideias').send(ideiaValida);
    const antes = Date.now();

    const res = await request(app)
      .post(`/api/ideias/${criada.body.id}/observacoes`)
      .send({
        ...observacaoValida,
        data_observacao: '2020-01-01T00:00:00.000Z',
      });

    expect(res.status).toBe(201);
    const gravada = new Date(res.body.data_observacao).getTime();
    expect(gravada).toBeGreaterThanOrEqual(antes - 1000);
    expect(gravada).not.toBe(new Date('2020-01-01T00:00:00.000Z').getTime());
  });

  it('retorna 400 quando o body é inválido', async () => {
    const criada = await request(app).post('/api/ideias').send(ideiaValida);

    const res = await request(app)
      .post(`/api/ideias/${criada.body.id}/observacoes`)
      .send({ observacao: '' });

    expect(res.status).toBe(400);
    expect(res.body.message).toBe('Dados inválidos');
  });

  it('retorna 404 para ideia inexistente', async () => {
    const res = await request(app).post('/api/ideias/999999/observacoes').send(observacaoValida);

    expect(res.status).toBe(404);
  });

  it('retorna 404 (REInexistenteError) quando re_responsavel_avaliacao não está em usuarios', async () => {
    const criada = await request(app).post('/api/ideias').send(ideiaValida);

    const res = await request(app)
      .post(`/api/ideias/${criada.body.id}/observacoes`)
      .send({ ...observacaoValida, re_responsavel_avaliacao: RE_INEXISTENTE });

    expect(res.status).toBe(404);
    expect(res.body.error).toBe('REInexistenteError');
    expect(res.body.message).toContain(RE_INEXISTENTE);

    const total = await db('observacoes').where({ ideia_id: criada.body.id }).count<{ count: string }[]>(
      '* as count',
    );
    expect(Number(total[0].count)).toBe(0);
  });

  it('retorna 409 quando a ideia já foi classificada', async () => {
    const criada = await request(app).post('/api/ideias').send(ideiaValida);
    await db('ideias').where({ id: criada.body.id }).update({
      data_classificacao: new Date(),
      resultado_classificacao: 'Cancelada',
      parecer: 'Fora de escopo',
      re_responsavel_classificacao: RE_CLASSIFICADOR,
    });

    const res = await request(app)
      .post(`/api/ideias/${criada.body.id}/observacoes`)
      .send(observacaoValida);

    expect(res.status).toBe(409);
  });
});

describe('GET /api/ideias/:id/observacoes', () => {
  it('lista as observações da ideia em ordem de criação', async () => {
    const criada = await request(app).post('/api/ideias').send(ideiaValida);
    await request(app)
      .post(`/api/ideias/${criada.body.id}/observacoes`)
      .send({ observacao: 'Primeira análise', re_responsavel_avaliacao: RE_OBS_1 });
    await request(app)
      .post(`/api/ideias/${criada.body.id}/observacoes`)
      .send({ observacao: 'Segunda análise', re_responsavel_avaliacao: RE_OBS_2 });

    const res = await request(app).get(`/api/ideias/${criada.body.id}/observacoes`);

    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(2);
    expect(res.body[0].observacao).toBe('Primeira análise');
    expect(res.body[1].observacao).toBe('Segunda análise');
  });

  it('retorna 404 para ideia inexistente', async () => {
    const res = await request(app).get('/api/ideias/999999/observacoes');

    expect(res.status).toBe(404);
  });
});

describe('POST /api/ideias/:id/classificacao', () => {
  const classificacaoValida = {
    resultado_classificacao: 'Implantada',
    parecer: 'Aprovada para implantação',
    re_responsavel_classificacao: RE_CLASSIFICADOR,
  };

  it('classifica a ideia e retorna 201 com data_classificacao do servidor', async () => {
    const criada = await request(app).post('/api/ideias').send(ideiaValida);
    const antes = Date.now();

    const res = await request(app)
      .post(`/api/ideias/${criada.body.id}/classificacao`)
      .send(classificacaoValida);

    const depois = Date.now();
    expect(res.status).toBe(201);
    expect(res.body.resultado_classificacao).toBe('Implantada');
    expect(res.body.parecer).toBe('Aprovada para implantação');
    expect(res.body.data_classificacao).not.toBeNull();
    const gravada = new Date(res.body.data_classificacao).getTime();
    expect(gravada).toBeGreaterThanOrEqual(antes - 1000);
    expect(gravada).toBeLessThanOrEqual(depois + 1000);
  });

  it('ignora data_classificacao enviada no body e grava a hora do servidor', async () => {
    const criada = await request(app).post('/api/ideias').send(ideiaValida);
    const antes = Date.now();

    const res = await request(app)
      .post(`/api/ideias/${criada.body.id}/classificacao`)
      .send({
        ...classificacaoValida,
        data_classificacao: '2020-01-01T00:00:00.000Z',
      });

    expect(res.status).toBe(201);
    const gravada = new Date(res.body.data_classificacao).getTime();
    expect(gravada).toBeGreaterThanOrEqual(antes - 1000);
    expect(gravada).not.toBe(new Date('2020-01-01T00:00:00.000Z').getTime());
  });

  it('retorna 400 quando resultado_classificacao é inválido', async () => {
    const criada = await request(app).post('/api/ideias').send(ideiaValida);

    const res = await request(app)
      .post(`/api/ideias/${criada.body.id}/classificacao`)
      .send({ ...classificacaoValida, resultado_classificacao: 'Aprovada' });

    expect(res.status).toBe(400);
    expect(res.body.message).toBe('Dados inválidos');
  });

  it('retorna 404 para ideia inexistente', async () => {
    const res = await request(app)
      .post('/api/ideias/999999/classificacao')
      .send(classificacaoValida);

    expect(res.status).toBe(404);
  });

  it('retorna 404 (REInexistenteError) quando re_responsavel_classificacao não está em usuarios', async () => {
    const criada = await request(app).post('/api/ideias').send(ideiaValida);

    const res = await request(app)
      .post(`/api/ideias/${criada.body.id}/classificacao`)
      .send({ ...classificacaoValida, re_responsavel_classificacao: RE_INEXISTENTE });

    expect(res.status).toBe(404);
    expect(res.body.error).toBe('REInexistenteError');
    expect(res.body.message).toContain(RE_INEXISTENTE);

    const ideia = await db('ideias').where({ id: criada.body.id }).first();
    expect(ideia.resultado_classificacao).toBeNull();
  });

  it('retorna 409 quando a ideia já foi classificada', async () => {
    const criada = await request(app).post('/api/ideias').send(ideiaValida);
    await request(app).post(`/api/ideias/${criada.body.id}/classificacao`).send(classificacaoValida);

    const res = await request(app)
      .post(`/api/ideias/${criada.body.id}/classificacao`)
      .send({ ...classificacaoValida, resultado_classificacao: 'Cancelada' });

    expect(res.status).toBe(409);
  });
});

describe('GET /api/ideias/:id/classificacao', () => {
  it('retorna os dados da classificação', async () => {
    const criada = await request(app).post('/api/ideias').send(ideiaValida);
    await request(app).post(`/api/ideias/${criada.body.id}/classificacao`).send({
      resultado_classificacao: 'Cancelada',
      parecer: 'Fora de escopo',
      re_responsavel_classificacao: RE_CLASSIFICADOR,
    });

    const res = await request(app).get(`/api/ideias/${criada.body.id}/classificacao`);

    expect(res.status).toBe(200);
    expect(res.body).toEqual({
      data_classificacao: expect.any(String),
      resultado_classificacao: 'Cancelada',
      parecer: 'Fora de escopo',
      re_responsavel_classificacao: RE_CLASSIFICADOR,
    });
  });

  it('retorna 404 quando a ideia ainda não foi classificada', async () => {
    const criada = await request(app).post('/api/ideias').send(ideiaValida);

    const res = await request(app).get(`/api/ideias/${criada.body.id}/classificacao`);

    expect(res.status).toBe(404);
    expect(res.body.error).toBe('ClassificacaoNaoEncontradaError');
    expect(res.body.message).toBe(`Ideia ${criada.body.id} ainda não foi classificada`);
  });

  it('retorna 404 para ideia inexistente', async () => {
    const res = await request(app).get('/api/ideias/999999/classificacao');

    expect(res.status).toBe(404);
  });
});

describe('GET /api/ideias/:id', () => {
  it('retorna a ideia completa com observações e nomes dos REs', async () => {
    const criada = await request(app).post('/api/ideias').send(ideiaValida);
    await request(app).post(`/api/ideias/${criada.body.id}/observacoes`).send({
      observacao: 'Alinhar escopo',
      re_responsavel_avaliacao: RE_AVALIADOR,
    });

    const res = await request(app).get(`/api/ideias/${criada.body.id}`);

    expect(res.status).toBe(200);
    expect(res.body.id).toBe(criada.body.id);
    expect(res.body.re_autor).toBe(RE_AUTOR);
    expect(res.body.re_autor_nome).toBe(NOME_AUTOR);
    expect(res.body.re_responsavel_classificacao).toBeNull();
    expect(res.body.re_responsavel_classificacao_nome).toBeNull();
    expect(res.body.observacoes).toHaveLength(1);
    expect(res.body.observacoes[0]).toMatchObject({
      re_responsavel_avaliacao: RE_AVALIADOR,
      re_responsavel_avaliacao_nome: NOME_AVALIADOR,
      observacao: 'Alinhar escopo',
    });
  });

  it('retorna nome do responsável pela classificação quando classificada', async () => {
    const criada = await request(app).post('/api/ideias').send(ideiaValida);
    await request(app).post(`/api/ideias/${criada.body.id}/classificacao`).send({
      resultado_classificacao: 'Implantada',
      parecer: 'Aprovado',
      re_responsavel_classificacao: RE_CLASSIFICADOR,
    });

    const res = await request(app).get(`/api/ideias/${criada.body.id}`);

    expect(res.status).toBe(200);
    expect(res.body.re_responsavel_classificacao).toBe(RE_CLASSIFICADOR);
    expect(res.body.re_responsavel_classificacao_nome).toBe(NOME_CLASSIFICADOR);
  });

  it('retorna 404 para ideia inexistente', async () => {
    const res = await request(app).get('/api/ideias/999999');

    expect(res.status).toBe(404);
    expect(res.body.error).toBe('IdeiaNaoEncontradaError');
    expect(res.body.message).toBe('Ideia 999999 não encontrada');
  });
});
