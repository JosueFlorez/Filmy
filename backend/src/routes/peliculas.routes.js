import { Router } from 'express';
import {
  crearPelicula,
  listarPeliculas,
  obtenerPelicula,
  actualizarPelicula,
  eliminarPelicula
} from '../controllers/peliculas.controller.js';
import { verificarToken, soloRoles } from '../middlewares/auth.middleware.js';

const router = Router();

// 👉 CRUD solo para ADMIN y CAJERO
router.post(
  '/',
  verificarToken,
  soloRoles('ADMIN', 'CAJERO'),
  crearPelicula
);

// Cartelera pública
router.get('/', listarPeliculas); // público
router.get('/:id', obtenerPelicula);

// 👉 Actualizar y eliminar también para ADMIN y CAJERO
router.put(
  '/:id',
  verificarToken,
  soloRoles('ADMIN', 'CAJERO'),
  actualizarPelicula
);

router.delete(
  '/:id',
  verificarToken,
  soloRoles('ADMIN', 'CAJERO'),
  eliminarPelicula
);

export default router;
