import { Request, Response } from 'express';
import { logger } from '../config/logger';
import { usuarioService } from '../services/usuarioService';

export const usuarioController = {
  async listar(_req: Request, res: Response): Promise<void> {
    const usuarios = await usuarioService.listarUsuarios();
    logger.info('Usuários listados', { total: usuarios.length });
    res.json(
      usuarios.map((u) => ({
        re: u.re,
        nome: u.nome,
        created_at: u.created_at,
      })),
    );
  },

  async criar(req: Request, res: Response): Promise<void> {
    const usuario = await usuarioService.criarUsuario(req.body);
    logger.info('Usuário cadastrado', { re: usuario.re, nome: usuario.nome });
    res.status(201).json(usuario);
  },
};
