// src/routes/reservas.routes.js
import { Router } from 'express';
import {
  crearReserva,
  listarMisReservas,
  listarReservas,
  cancelarReserva,
  confirmarReserva,
  disponibilidadFuncion
} from '../controllers/reservas.controller.js';
import { verificarToken, soloRoles } from '../middlewares/auth.middleware.js';

const router = Router();

// Crear reserva (cliente, cajero, admin: cualquier usuario autenticado)
router.post('/', verificarToken, crearReserva);

// Ver mis reservas (cliente ve las suyas, cajero/admin también lo pueden usar)
router.get('/mias', verificarToken, listarMisReservas);

// Listar reservas generales (ADMIN o CAJERO)
router.get('/', verificarToken, soloRoles('ADMIN', 'CAJERO'), listarReservas);

// Cancelar reserva
router.patch('/:id/cancelar', verificarToken, cancelarReserva);

// Confirmar reserva
router.patch('/:id/confirmar', verificarToken, confirmarReserva);

// Disponibilidad de sillas para una función
router.get('/funcion/:id_funcion/disponibilidad', verificarToken, disponibilidadFuncion);

export default router;
