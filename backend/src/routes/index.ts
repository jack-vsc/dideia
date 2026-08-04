import { Router, Request, Response } from 'express';
import { ideiaRoutes } from './ideiaRoutes';
import { usuarioRoutes } from './usuarioRoutes';

const routes = Router();

routes.get('/health', (_req: Request, res: Response) => {
  res.status(200).json({ status: 'ok', timestamp: new Date().toISOString() });
});

routes.use('/api/ideias', ideiaRoutes);
routes.use('/api/usuarios', usuarioRoutes);

export { routes };
