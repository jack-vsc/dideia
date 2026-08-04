import { z } from 'zod';
import { logger } from '../config/logger';
import { Usuario } from '../models/usuario';
import { usuarioRepository } from '../repositories/usuarioRepository';
import { RECodigoInvalidoError, REJaExisteError, ValidationError } from '../utils/errors';

/** Formato obrigatório: "RE" + exatamente 6 dígitos (ex: RE000123). */
const RE_REGEX = /^RE\d{6}$/;

const criarUsuarioSchema = z.object({
  re: z
    .string()
    .trim()
    .regex(RE_REGEX, 'formato inválido: use RE seguido de 6 dígitos (ex: RE000123)'),
  nome: z
    .string({ error: 'nome é obrigatório' })
    .trim()
    .min(3, 'nome deve ter no mínimo 3 caracteres'),
});

function temErroNoPath(issues: z.ZodIssue[], path: string): boolean {
  return issues.some((issue) => issue.path[0] === path);
}

export const usuarioService = {
  async listarUsuarios(): Promise<Usuario[]> {
    return usuarioRepository.findAll();
  },

  async criarUsuario(input: unknown): Promise<Usuario> {
    const parsed = criarUsuarioSchema.safeParse(input);
    if (!parsed.success) {
      const issues = parsed.error.issues;
      const reInformado =
        typeof input === 'object' && input !== null && 're' in input
          ? String((input as { re: unknown }).re)
          : undefined;

      if (temErroNoPath(issues, 're')) {
        logger.warn('Tentativa de cadastro com RE inválido', { re: reInformado });
        throw new RECodigoInvalidoError(reInformado);
      }

      const mensagemNome =
        issues.find((issue) => issue.path[0] === 'nome')?.message ?? 'Dados inválidos';
      logger.warn('Tentativa de cadastro com nome inválido', { mensagemNome });
      throw new ValidationError(mensagemNome, issues);
    }

    const { re, nome } = parsed.data;
    const existente = await usuarioRepository.findByRe(re);
    if (existente) {
      logger.warn('Tentativa de cadastrar RE já existente', { re });
      throw new REJaExisteError(re);
    }

    return usuarioRepository.create({ re, nome });
  },
};
