import request from 'supertest';
import { app } from '../app';
import { db } from '../config/database';

beforeEach(async () => {
  await db('observacoes').del();
  await db('ideias').del();
  await db('usuarios').del();
});

afterAll(async () => {
  await db.destroy();
});

describe('GET /api/usuarios', () => {
  it('lista os usuários cadastrados ordenados por RE', async () => {
    await db('usuarios').insert([
      { re: 'RE000002', nome: 'Bruno' },
      { re: 'RE000001', nome: 'Ana' },
    ]);

    const res = await request(app).get('/api/usuarios');

    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(2);
    expect(res.body.map((u: { re: string }) => u.re)).toEqual(['RE000001', 'RE000002']);
    expect(res.body[0]).toEqual({
      re: 'RE000001',
      nome: 'Ana',
      created_at: expect.any(String),
    });
  });

  it('retorna lista vazia quando não há usuários', async () => {
    const res = await request(app).get('/api/usuarios');

    expect(res.status).toBe(200);
    expect(res.body).toEqual([]);
  });
});

describe('POST /api/usuarios', () => {
  it('cadastra um usuário válido e retorna 201 com re e nome', async () => {
    const res = await request(app)
      .post('/api/usuarios')
      .send({ re: 'RE000123', nome: 'Maria Silva' });

    expect(res.status).toBe(201);
    expect(res.body.re).toBe('RE000123');
    expect(res.body.nome).toBe('Maria Silva');
    expect(res.body.created_at).toBeDefined();

    const noBanco = await db('usuarios').where({ re: 'RE000123' }).first();
    expect(noBanco).toMatchObject({ re: 'RE000123', nome: 'Maria Silva' });
  });

  it('retorna 400 (RECodigoInvalidoError) para formato inválido', async () => {
    const res = await request(app)
      .post('/api/usuarios')
      .send({ re: 'INVALIDO', nome: 'Maria Silva' });

    expect(res.status).toBe(400);
    expect(res.body.error).toBe('RECodigoInvalidoError');
    expect(res.body.message).toContain('RE inválido');
  });

  it('retorna 400 para RE com quantidade de dígitos diferente de 6', async () => {
    const res = await request(app)
      .post('/api/usuarios')
      .send({ re: 'RE12345', nome: 'Maria Silva' });

    expect(res.status).toBe(400);
    expect(res.body.error).toBe('RECodigoInvalidoError');
  });

  it('retorna 400 (ValidationError) quando nome está ausente', async () => {
    const res = await request(app).post('/api/usuarios').send({ re: 'RE000123' });

    expect(res.status).toBe(400);
    expect(res.body.error).toBe('ValidationError');
  });

  it('retorna 400 (ValidationError) quando nome tem menos de 3 caracteres', async () => {
    const res = await request(app)
      .post('/api/usuarios')
      .send({ re: 'RE000123', nome: 'Ab' });

    expect(res.status).toBe(400);
    expect(res.body.error).toBe('ValidationError');
    expect(res.body.message).toContain('mínimo 3');
  });

  it('retorna 409 (REJaExisteError) quando o RE já está cadastrado', async () => {
    await request(app).post('/api/usuarios').send({ re: 'RE000123', nome: 'Maria Silva' });

    const res = await request(app)
      .post('/api/usuarios')
      .send({ re: 'RE000123', nome: 'Outro Nome' });

    expect(res.status).toBe(409);
    expect(res.body.error).toBe('REJaExisteError');
    expect(res.body.message).toBe('RE RE000123 já está cadastrado');
  });
});
