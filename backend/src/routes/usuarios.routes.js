import { Router } from 'express';
import {
  crearUsuario,
  listarUsuarios,
  obtenerUsuario,
  actualizarUsuario,
  eliminarUsuario,
  marcarComoVip              
} from '../controllers/usuarios.controller.js';
import { verificarToken, soloRoles } from '../middlewares/auth.middleware.js';

const router = Router();


// Solo ADMIN puede crear y gestionar usuarios
router.post('/', verificarToken, soloRoles('ADMIN'), crearUsuario);
router.get('/', verificarToken, soloRoles('ADMIN'), listarUsuarios);
router.get('/:id', verificarToken, soloRoles('ADMIN'), obtenerUsuario);
router.put('/:id', verificarToken, soloRoles('ADMIN'), actualizarUsuario);
router.delete('/:id', verificarToken, soloRoles('ADMIN'), eliminarUsuario);
router.patch('/mi/vip', verificarToken, marcarComoVip);

// ✅ Ruta para que el propio usuario se vuelva VIP
router.patch('/mi/vip', verificarToken, marcarComoVip);

export default router;