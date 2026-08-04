import { db } from '../config/database';
import { REInexistenteError, ValidationError } from '../utils/errors';
import { ideiaService } from './ideiaService';

const RE_AUTOR = 'RE012345';

const ideiaValida = {
  re_autor: RE_AUTOR,
  o_que_pode_ser_melhorado: 'Processo de aprovação',
  como_e_feito_hoje: 'Por email',
  como_pode_ser_melhorado: 'Workflow no sistema',
  qual_beneficio: 'Rastreabilidade',
};

beforeEach(async () => {
  await db('observacoes').del();
  await db('ideias').del();
  await db('usuarios').del();
  await db('usuarios').insert([{ re: RE_AUTOR }]);
});

afterAll(async () => {
  await db.destroy();
});

describe('ideiaService.criarIdeia', () => {
  it('cria uma ideia válida com data_registro padrão e campos de classificação nulos', async () => {
    const ideia = await ideiaService.criarIdeia(ideiaValida);

    expect(ideia.id).toBeGreaterThan(0);
    expect(ideia.re_autor).toBe(RE_AUTOR);
    expect(ideia.data_registro).toBeInstanceOf(Date);
    expect(ideia.data_classificacao).toBeNull();
    expect(ideia.resultado_classificacao).toBeNull();
    expect(ideia.parecer).toBeNull();
    expect(ideia.re_responsavel_classificacao).toBeNull();

    const persistidas = await db('ideias').where({ id: ideia.id });
    expect(persistidas).toHaveLength(1);
  });

  it('lança ValidationError quando campos obrigatórios estão ausentes', async () => {
    await expect(ideiaService.criarIdeia({ re_autor: RE_AUTOR })).rejects.toBeInstanceOf(
      ValidationError,
    );
  });

  it('lança ValidationError quando campo obrigatório é string vazia', async () => {
    await expect(
      ideiaService.criarIdeia({ ...ideiaValida, qual_beneficio: '   ' }),
    ).rejects.toBeInstanceOf(ValidationError);
  });

  it('lança REInexistenteError quando re_autor não está em usuarios', async () => {
    await expect(
      ideiaService.criarIdeia({ ...ideiaValida, re_autor: 'RE555555' }),
    ).rejects.toBeInstanceOf(REInexistenteError);

    const total = await db('ideias').count<{ count: string }[]>('* as count');
    expect(Number(total[0].count)).toBe(0);
  });
});
