import { pool } from '../config/db.js';

// Crear usuario (ADMIN para crear cajeros/clientes)
export const crearUsuario = async (req, res) => {
  try {
    const { nombre, email, password, id_rol, es_vip } = req.body;

    if (!nombre || !email || !password || !id_rol) {
      return res.status(400).json({ msg: 'nombre, email, password e id_rol son obligatorios' });
    }

    const [result] = await pool.query(
      `INSERT INTO usuarios (nombre, email, password, id_rol, es_vip)
       VALUES (?, ?, ?, ?, ?)`,
      [nombre, email, password, id_rol, es_vip ? 1 : 0]
    );

    res.status(201).json({ msg: 'Usuario creado', id_usuario: result.insertId });

  } catch (error) {
    console.error(error);
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(400).json({ msg: 'El email ya está registrado' });
    }
    res.status(500).json({ msg: 'Error en el servidor' });
  }
};

// Listar usuarios (con filtro opcional por rol)
export const listarUsuarios = async (req, res) => {
  try {
    const { rol } = req.query;

    let query = `
      SELECT u.id_usuario, u.nombre, u.email, u.es_vip, u.estado,
             r.nombre AS rol
      FROM usuarios u
      JOIN roles r ON u.id_rol = r.id_rol
    `;
    const params = [];

    if (rol) {
      query += ' WHERE r.nombre = ?';
      params.push(rol);
    }

    const [rows] = await pool.query(query, params);
    res.json(rows);

  } catch (error) {
    console.error(error);
    res.status(500).json({ msg: 'Error en el servidor' });
  }
};

// Obtener usuario por id
export const obtenerUsuario = async (req, res) => {
  try {
    const { id } = req.params;
    const [rows] = await pool.query(
      `SELECT u.id_usuario, u.nombre, u.email, u.es_vip, u.estado,
              r.nombre AS rol
       FROM usuarios u
       JOIN roles r ON u.id_rol = r.id_rol
       WHERE u.id_usuario = ?`,
      [id]
    );

    if (rows.length === 0) {
      return res.status(404).json({ msg: 'Usuario no encontrado' });
    }

    res.json(rows[0]);

  } catch (error) {
    console.error(error);
    res.status(500).json({ msg: 'Error en el servidor' });
  }
};

// Actualizar usuario
export const actualizarUsuario = async (req, res) => {
  try {
    const { id } = req.params;
    const { nombre, email, password, id_rol, es_vip, estado } = req.body;

    // Obtener usuario actual
    const [rows] = await pool.query('SELECT * FROM usuarios WHERE id_usuario = ?', [id]);
    if (rows.length === 0) {
      return res.status(404).json({ msg: 'Usuario no encontrado' });
    }

    const usuarioActual = rows[0];

    const nuevoNombre = nombre ?? usuarioActual.nombre;
    const nuevoEmail = email ?? usuarioActual.email;
    const nuevoIdRol = id_rol ?? usuarioActual.id_rol;
    const nuevoEsVip = es_vip !== undefined ? (es_vip ? 1 : 0) : usuarioActual.es_vip;
    const nuevoEstado = estado !== undefined ? estado : usuarioActual.estado;
    const nuevaPassword = password ?? usuarioActual.password;  // ✅ sin hash

    await pool.query(
      `UPDATE usuarios
       SET nombre = ?, email = ?, password = ?, id_rol = ?, es_vip = ?, estado = ?
       WHERE id_usuario = ?`,
      [nuevoNombre, nuevoEmail, nuevaPassword, nuevoIdRol, nuevoEsVip, nuevoEstado, id]
    );

    res.json({ msg: 'Usuario actualizado' });

  } catch (error) {
    console.error(error);
    res.status(500).json({ msg: 'Error en el servidor' });
  }
};

// "Eliminar" usuario (baja lógica)
export const eliminarUsuario = async (req, res) => {
  try {
    const { id } = req.params;

    await pool.query(
      'UPDATE usuarios SET estado = 0 WHERE id_usuario = ?',
      [id]
    );

    res.json({ msg: 'Usuario desactivado' });

  } catch (error) {
    console.error(error);
    res.status(500).json({ msg: 'Error en el servidor' });
  }
};


export const marcarComoVip = async (req, res) => {
  try {
    // req.user viene del token (auth.middleware)
    const id_usuario = req.user?.id_usuario;

    if (!id_usuario) {
      return res.status(401).json({ msg: 'No se pudo identificar al usuario.' });
    }

    // Actualizar en base de datos
    await pool.query(
      'UPDATE usuarios SET es_vip = 1 WHERE id_usuario = ?',
      [id_usuario]
    );

    // Devolver usuario actualizado (opcional pero útil)
    const [rows] = await pool.query(
      'SELECT id_usuario, nombre, email, es_vip, id_rol FROM usuarios WHERE id_usuario = ?',
      [id_usuario]
    );

    return res.status(200).json({
      msg: 'Usuario actualizado a VIP',
      usuario: rows[0]
    });

  } catch (error) {
    console.error('Error al marcar usuario como VIP:', error);
    return res.status(500).json({ msg: 'Error en el servidor' });
  }
};