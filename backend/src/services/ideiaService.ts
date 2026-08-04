import { z } from 'zod';
import { logger } from '../config/logger';
import { Ideia, IdeiaComNomes } from '../models/ideia';
import { Observacao, ObservacaoComNome } from '../models/observacao';
import { ideiaRepository } from '../repositories/ideiaRepository';
import { observacaoRepository } from '../repositories/observacaoRepository';
import { usuarioRepository } from '../repositories/usuarioRepository';
import {
  ClassificacaoNaoEncontradaError,
  IdeiaJaClassificadaError,
  IdeiaNaoEncontradaError,
  REInexistenteError,
  ValidationError,
} from '../utils/errors';

const campoObrigatorio = z.string().trim().min(1, 'campo obrigatório');

const criarIdeiaSchema = z.object({
  re_autor: campoObrigatorio,
  o_que_pode_ser_melhorado: campoObrigatorio,
  como_e_feito_hoje: campoObrigatorio,
  como_pode_ser_melhorado: campoObrigatorio,
  qual_beneficio: campoObrigatorio,
  data_registro: z.coerce.date().optional(),
});

const atualizarIdeiaSchema = z
  .object({
    o_que_pode_ser_melhorado: campoObrigatorio.optional(),
    como_e_feito_hoje: campoObrigatorio.optional(),
    como_pode_ser_melhorado: campoObrigatorio.optional(),
    qual_beneficio: campoObrigatorio.optional(),
  })
  .refine((data) => Object.values(data).some((v) => v !== undefined), {
    message: 'informe ao menos um campo para atualizar',
  });

const registrarObservacaoSchema = z.object({
  observacao: campoObrigatorio,
  re_responsavel_avaliacao: campoObrigatorio,
});

const classificarIdeiaSchema = z.object({
  resultado_classificacao: z.enum(['Cancelada', 'Implantada']),
  parecer: campoObrigatorio,
  re_responsavel_classificacao: campoObrigatorio,
});

function parse<Schema extends z.ZodType>(schema: Schema, input: unknown): z.output<Schema> {
  const result = schema.safeParse(input);
  if (!result.success) {
    throw new ValidationError('Dados inválidos', result.error.issues);
  }
  return result.data;
}

async function buscarIdeiaOuFalhar(id: number): Promise<Ideia> {
  const ideia = await ideiaRepository.findById(id);
  if (!ideia) {
    throw new IdeiaNaoEncontradaError(id);
  }
  return ideia;
}

function garantirNaoClassificada(ideia: Ideia): void {
  if (ideia.resultado_classificacao !== null) {
    throw new IdeiaJaClassificadaError(ideia.id);
  }
}

/** Evita erro genérico de FK: valida existência do RE em `usuarios` antes de persistir. */
async function garantirUsuarioExiste(re: string): Promise<void> {
  const usuario = await usuarioRepository.findByRe(re);
  if (!usuario) {
    logger.warn('RE informado não cadastrado em usuarios', { re });
    throw new REInexistenteError(re);
  }
}

export const ideiaService = {
  async listarIdeias(): Promise<Ideia[]> {
    return ideiaRepository.findAll();
  },

  async buscarIdeia(id: number): Promise<IdeiaComNomes & { observacoes: ObservacaoComNome[] }> {
    const ideia = await ideiaRepository.findByIdComNomes(id);
    if (!ideia) {
      throw new IdeiaNaoEncontradaError(id);
    }
    const observacoes = await observacaoRepository.findByIdeiaIdComNomes(id);
    return { ...ideia, observacoes };
  },

  async listarObservacoes(ideiaId: number): Promise<Observacao[]> {
    await buscarIdeiaOuFalhar(ideiaId);
    return observacaoRepository.findByIdeiaId(ideiaId);
  },

  async criarIdeia(input: unknown): Promise<Ideia> {
    const data = parse(criarIdeiaSchema, input);
    await garantirUsuarioExiste(data.re_autor);
    return ideiaRepository.create({
      ...data,
      data_registro: data.data_registro ?? new Date(),
    });
  },

  async atualizarIdeia(id: number, input: unknown): Promise<Ideia> {
    const data = parse(atualizarIdeiaSchema, input);
    const ideia = await buscarIdeiaOuFalhar(id);
    garantirNaoClassificada(ideia);
    const atualizada = await ideiaRepository.update(id, data);
    return atualizada as Ideia;
  },

  async registrarObservacao(ideiaId: number, input: unknown): Promise<Observacao> {
    const data = parse(registrarObservacaoSchema, input);
    const ideia = await buscarIdeiaOuFalhar(ideiaId);
    garantirNaoClassificada(ideia);
    await garantirUsuarioExiste(data.re_responsavel_avaliacao);
    // Data/hora sempre do servidor — qualquer data_observacao no body é ignorada.
    return observacaoRepository.create({
      ideia_id: ideia.id,
      observacao: data.observacao,
      re_responsavel_avaliacao: data.re_responsavel_avaliacao,
      data_observacao: new Date(),
    });
  },

  async classificarIdeia(id: number, input: unknown): Promise<Ideia> {
    const data = parse(classificarIdeiaSchema, input);
    const ideia = await buscarIdeiaOuFalhar(id);
    garantirNaoClassificada(ideia);
    await garantirUsuarioExiste(data.re_responsavel_classificacao);
    // Data/hora sempre do servidor — qualquer data_classificacao no body é ignorada.
    const classificada = await ideiaRepository.classify(id, {
      ...data,
      data_classificacao: new Date(),
    });
    return classificada as Ideia;
  },

  async buscarClassificacao(id: number): Promise<ClassificacaoDaIdeia> {
    const ideia = await buscarIdeiaOuFalhar(id);
    if (ideia.resultado_classificacao === null) {
      throw new ClassificacaoNaoEncontradaError(id);
    }
    return {
      data_classificacao: ideia.data_classificacao,
      resultado_classificacao: ideia.resultado_classificacao,
      parecer: ideia.parecer,
      re_responsavel_classificacao: ideia.re_responsavel_classificacao,
    };
  },
};

export type ClassificacaoDaIdeia = Pick<
  Ideia,
  'data_classificacao' | 'resultado_classificacao' | 'parecer' | 're_responsavel_classificacao'
>;
