import { Router } from 'express';
import {
  crearTicketDirecto,
  crearTicketDesdeReserva,
  listarMisTickets,
  listarTickets,
  obtenerTicket
} from '../controllers/tickets.controller.js';
import { verificarToken, soloRoles } from '../middlewares/auth.middleware.js';
import { crearTicketsMultiples } from '../controllers/tickets.controller.js';

const router = Router();

// Compra directa (cliente, cajero o admin)
router.post('/', verificarToken, crearTicketDirecto);

// Compra desde reserva
router.post('/desde-reserva/:id_reserva', verificarToken, crearTicketDesdeReserva);

// Mis tickets (cliente)
router.get('/mios', verificarToken, listarMisTickets);

// Listar tickets (admin/cajero)
router.get('/', verificarToken, soloRoles('ADMIN', 'CAJERO'), listarTickets);

// Obtener ticket por id
router.get('/:id', verificarToken, obtenerTicket);

// Compra múltiple
router.post('/multiples', verificarToken, crearTicketsMultiples);

export default router;
