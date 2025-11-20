// src/routes/salas.routes.js
import { Router } from 'express';
import {
  crearSala,
  listarSalas,
  obtenerSala,
  listarSillasPorSala,
  actualizarSala,
  eliminarSala
} from '../controllers/salas.controller.js';
import { verificarToken, soloRoles } from '../middlewares/auth.middleware.js';

const router = Router();

// ✅ Crear / editar / eliminar salas (ADMIN y CAJERO)
router.post('/', verificarToken, soloRoles('ADMIN', 'CAJERO'), crearSala);
router.put('/:id', verificarToken, soloRoles('ADMIN', 'CAJERO'), actualizarSala);
router.delete('/:id', verificarToken, soloRoles('ADMIN', 'CAJERO'), eliminarSala);

// Listar salas (ADMIN, CAJERO, CLIENTE – pero igual requiere token)
router.get('/', verificarToken, listarSalas);
router.get('/:id', verificarToken, obtenerSala);

// Listar sillas de una sala (para mostrar el plano)
router.get('/:id/sillas', verificarToken, listarSillasPorSala);

export default router;
