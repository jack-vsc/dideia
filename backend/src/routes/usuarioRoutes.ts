import { Router } from 'express';
import { usuarioController } from '../controllers/usuarioController';

const usuarioRoutes = Router();

usuarioRoutes.get('/', usuarioController.listar);
usuarioRoutes.post('/', usuarioController.criar);

export { usuarioRoutes };
