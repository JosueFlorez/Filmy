import { pool } from '../config/db.js';
import jwt from 'jsonwebtoken';
import dotenv from 'dotenv';
import { registrarLoc } from '../utils/logger.js';

dotenv.config();

// 🔹 LOGIN
export const loginController = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ msg: 'Email y contraseña son obligatorios' });
    }

    const [rows] = await pool.query(
      `SELECT u.id_usuario, u.nombre, u.email, u.password, u.es_vip,
              r.nombre AS rol
       FROM usuarios u
       JOIN roles r ON u.id_rol = r.id_rol
       WHERE u.email = ? AND u.estado = 1`,
      [email]
    );

    if (rows.length === 0) {
      return res.status(401).json({ msg: 'Usuario no encontrado o inactivo' });
    }

    const user = rows[0];

    // ✅ Comparación directa SIN hash
    if (password !== user.password) {
      return res.status(401).json({ msg: 'Contraseña incorrecta' });
    }

    const token = jwt.sign(
      {
        id_usuario: user.id_usuario,
        rol: user.rol,
        es_vip: user.es_vip
      },
      process.env.JWT_SECRET,
      { expiresIn: '8h' }
    );

    // Registrar en LOC
    await registrarLoc(
      user.id_usuario,
      'LOGIN',
      'Inicio de sesión exitoso'
    );

    res.json({
      msg: 'Login exitoso',
      token,
      usuario: {
        id_usuario: user.id_usuario,
        nombre: user.nombre,
        email: user.email,
        rol: user.rol,
        es_vip: user.es_vip
      }
    });

  } catch (error) {
    console.error('ERROR EN LOGIN:', error);
    return res.status(500).json({
      msg: 'Error en el servidor',
      detalle: error.message
    });
  }
};

// 🔹 REGISTRO DE CLIENTE (público)
export const registerController = async (req, res) => {
  try {
    const { nombre, email, password } = req.body;

    if (!nombre || !email || !password) {
      return res.status(400).json({
        msg: 'Nombre, email y contraseña son obligatorios'
      });
    }

    // ¿ya existe el email?
    const [existe] = await pool.query(
      'SELECT id_usuario FROM usuarios WHERE email = ?',
      [email]
    );
    if (existe.length > 0) {
      return res.status(400).json({
        msg: 'El email ya está registrado'
      });
    }

    // Buscar el id_rol para CLIENTE
    const [roles] = await pool.query(
      'SELECT id_rol FROM roles WHERE nombre = ? LIMIT 1',
      ['CLIENTE']
    );
    if (roles.length === 0) {
      return res.status(500).json({
        msg: 'Rol CLIENTE no configurado en la tabla roles'
      });
    }
    const id_rol_cliente = roles[0].id_rol;

    // Insertar usuario como CLIENTE, es_vip = 0, estado = 1 (activo)
    const [result] = await pool.query(
      `INSERT INTO usuarios (nombre, email, password, id_rol, es_vip, estado)
       VALUES (?, ?, ?, ?, 0, 1)`,
      [nombre, email, password, id_rol_cliente]
    );

    const nuevoUsuario = {
      id_usuario: result.insertId,
      nombre,
      email,
      rol: 'CLIENTE',
      es_vip: 0,
      estado: 1
    };

    // Registrar en LOC
    await registrarLoc(
      result.insertId,
      'REGISTER_CLIENTE',
      `Registro de nuevo cliente con email ${email}`
    );

    return res.status(201).json({
      msg: 'Usuario registrado correctamente. Ya puedes iniciar sesión.',
      usuario: nuevoUsuario
    });

  } catch (error) {
    console.error('ERROR EN REGISTER:', error);
    return res.status(500).json({
      msg: 'Error en el servidor',
      detalle: error.message
    });
  }
};
