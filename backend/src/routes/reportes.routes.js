import { Router } from 'express';
import {
  ventasPorPelicula,
  ventasPorFechaHora,
  ventasPorClienteVip
} from '../controllers/reportes.controller.js';
import { verificarToken, soloRoles } from '../middlewares/auth.middleware.js';

const router = Router();

// Todos los reportes: solo ADMIN y CAJERO
router.get('/ventas/pelicula', verificarToken, soloRoles('ADMIN', 'CAJERO'), ventasPorPelicula);
router.get('/ventas/fecha-hora', verificarToken, soloRoles('ADMIN', 'CAJERO'), ventasPorFechaHora);
router.get('/ventas/vip', verificarToken, soloRoles('ADMIN', 'CAJERO'), ventasPorClienteVip);

export default router;