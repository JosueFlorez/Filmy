import { Router } from 'express';
import { listarLoc } from '../controllers/loc.controller.js';
import { verificarToken, soloRoles } from '../middlewares/auth.middleware.js';

const router = Router();

// Solo ADMIN puede ver el log completo
router.get('/', verificarToken, soloRoles('ADMIN'), listarLoc);

export default router;