import { NextFunction, Request, Response } from 'express';
import { ZodError } from 'zod';
import { logger } from '../config/logger';
import { AppError, IdeiaJaClassificadaError, REJaExisteError, ValidationError } from '../utils/errors';

interface ErrorBody {
  error: string;
  message: string;
  issues?: unknown;
}

export function errorHandler(
  err: Error,
  req: Request,
  res: Response,
  _next: NextFunction,
): void {
  const contexto = { method: req.method, url: req.originalUrl };

  if (err instanceof AppError) {
    const mensagem =
      err instanceof IdeiaJaClassificadaError || err instanceof REJaExisteError
        ? `Operação bloqueada por regra de negócio: ${err.message}`
        : err.message;
    logger.warn(mensagem, { ...contexto, error: err.name, status: err.statusCode });
    const body: ErrorBody = { error: err.name, message: err.message };
    if (err instanceof ValidationError && err.issues) {
      body.issues = err.issues;
    }
    res.status(err.statusCode).json(body);
    return;
  }

  if (err instanceof ZodError) {
    logger.warn('Erro de validação', { ...contexto, error: 'ZodError', issues: err.issues });
    res.status(400).json({
      error: 'ValidationError',
      message: 'Dados inválidos',
      issues: err.issues,
    });
    return;
  }

  logger.error(err.message, { ...contexto, error: err.name, stack: err.stack });
  res.status(500).json({
    error: 'InternalServerError',
    message: 'Erro interno do servidor',
  });
}
