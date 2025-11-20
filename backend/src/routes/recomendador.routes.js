import { Router } from 'express';
import { verificarToken } from '../middlewares/auth.middleware.js';
import { chatRecomendador } from '../controllers/recomendador.controller.js';

const router = Router();

// Chat de recomendaciones (requiere usuario logueado)
router.post('/chat', verificarToken, chatRecomendador);

export default router;
