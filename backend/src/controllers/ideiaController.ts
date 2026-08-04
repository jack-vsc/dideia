import { Request, Response } from 'express';
import { logger } from '../config/logger';
import { ideiaService } from '../services/ideiaService';
import { ValidationError } from '../utils/errors';

function parseId(raw: string | string[]): number {
  const id = Number(raw);
  if (typeof raw !== 'string' || !Number.isInteger(id) || id <= 0) {
    throw new ValidationError(`id inválido: ${raw}`);
  }
  return id;
}

export const ideiaController = {
  async listar(_req: Request, res: Response): Promise<void> {
    const ideias = await ideiaService.listarIdeias();
    logger.info('Ideias listadas', { total: ideias.length });
    res.json(
      ideias.map((ideia) => ({
        id: ideia.id,
        re_autor: ideia.re_autor,
        data_registro: ideia.data_registro,
        status: ideia.resultado_classificacao ?? 'Em avaliação',
      })),
    );
  },

  async detalhar(req: Request, res: Response): Promise<void> {
    const id = parseId(req.params.id);
    const ideia = await ideiaService.buscarIdeia(id);
    logger.info('Ideia consultada', { id });
    res.json(ideia);
  },

  async atualizar(req: Request, res: Response): Promise<void> {
    const id = parseId(req.params.id);
    const ideia = await ideiaService.atualizarIdeia(id, req.body);
    logger.info('Ideia atualizada', { id });
    res.json(ideia);
  },

  async criar(req: Request, res: Response): Promise<void> {
    const ideia = await ideiaService.criarIdeia(req.body);
    logger.info('Ideia criada', { id: ideia.id, re_autor: ideia.re_autor });
    res.status(201).json(ideia);
  },

  async registrarObservacao(req: Request, res: Response): Promise<void> {
    const ideiaId = parseId(req.params.id);
    const observacao = await ideiaService.registrarObservacao(ideiaId, req.body);
    logger.info('Observação registrada', { id: observacao.id, ideia_id: ideiaId });
    res.status(201).json(observacao);
  },

  async listarObservacoes(req: Request, res: Response): Promise<void> {
    const ideiaId = parseId(req.params.id);
    const observacoes = await ideiaService.listarObservacoes(ideiaId);
    logger.info('Observações listadas', { ideia_id: ideiaId, total: observacoes.length });
    res.json(observacoes);
  },

  async classificar(req: Request, res: Response): Promise<void> {
    const id = parseId(req.params.id);
    const ideia = await ideiaService.classificarIdeia(id, req.body);
    logger.info('Ideia classificada', {
      id,
      resultado_classificacao: ideia.resultado_classificacao,
    });
    res.status(201).json(ideia);
  },

  async buscarClassificacao(req: Request, res: Response): Promise<void> {
    const id = parseId(req.params.id);
    const classificacao = await ideiaService.buscarClassificacao(id);
    logger.info('Classificação consultada', { id });
    res.json(classificacao);
  },
};
