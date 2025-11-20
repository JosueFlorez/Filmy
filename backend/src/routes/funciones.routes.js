// src/routes/funciones.routes.js
import { Router } from 'express';
import {
  crearFuncion,
  listarFunciones,
  obtenerFuncion,
  actualizarFuncion,
  eliminarFuncion
} from '../controllers/funciones.controller.js';
import { verificarToken, soloRoles } from '../middlewares/auth.middleware.js';

const router = Router();

// ✅ Crear función (ADMIN y CAJERO)
router.post('/', verificarToken, soloRoles('ADMIN', 'CAJERO'), crearFuncion);

// Listar funciones (público, lo usas en cartelera)
router.get('/', listarFunciones);

// Obtener función por ID (público)
router.get('/:id', obtenerFuncion);

// ✅ Actualizar y eliminar funciones (ADMIN y CAJERO)
router.put('/:id', verificarToken, soloRoles('ADMIN', 'CAJERO'), actualizarFuncion);
router.delete('/:id', verificarToken, soloRoles('ADMIN', 'CAJERO'), eliminarFuncion);

export default router;
