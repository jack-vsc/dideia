import { Router } from 'express';
import { ideiaController } from '../controllers/ideiaController';

const ideiaRoutes = Router();

ideiaRoutes.get('/', ideiaController.listar);
ideiaRoutes.get('/:id', ideiaController.detalhar);
ideiaRoutes.post('/', ideiaController.criar);
ideiaRoutes.put('/:id', ideiaController.atualizar);
ideiaRoutes.post('/:id/observacoes', ideiaController.registrarObservacao);
ideiaRoutes.get('/:id/observacoes', ideiaController.listarObservacoes);
ideiaRoutes.post('/:id/classificacao', ideiaController.classificar);
ideiaRoutes.get('/:id/classificacao', ideiaController.buscarClassificacao);

export { ideiaRoutes };
