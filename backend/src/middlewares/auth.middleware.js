import jwt from 'jsonwebtoken';
import dotenv from 'dotenv';

dotenv.config();

export const verificarToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];

  if (!authHeader) {
    return res.status(401).json({ msg: 'Token no proporcionado' });
  }

  const token = authHeader.split(' ')[1]; // "Bearer TOKEN"

  if (!token) {
    return res.status(401).json({ msg: 'Formato de token inválido' });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded; // { id_usuario, rol }
    next();
  } catch (error) {
    return res.status(401).json({ msg: 'Token inválido o expirado' });
  }
};

export const soloRoles = (...rolesPermitidos) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ msg: 'No autenticado' });
    }
    if (!rolesPermitidos.includes(req.user.rol)) {
      return res.status(403).json({ msg: 'No tienes permiso para esta acción' });
    }
    next();
  };
};

export const requireAdmin = (req, res, next) => {
  if (req.user.rol !== 'ADMIN') {
    return res.status(403).json({ msg: 'Solo administradores pueden realizar esta acción' });
  }
  next();
};

// 👉 NUEVO:
export const requireAdminOCajero = (req, res, next) => {
  if (req.user.rol === 'ADMIN' || req.user.rol === 'CAJERO') {
    return next();
  }
  return res.status(403).json({ msg: 'Solo administradores o cajeros pueden realizar esta acción' });
};