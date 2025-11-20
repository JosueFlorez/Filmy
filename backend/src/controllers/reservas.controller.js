// src/controllers/reservas.controller.js
import { pool } from '../config/db.js';
import { registrarLoc } from '../utils/logger.js';

// 🔹 Crear reserva
export const crearReserva = async (req, res) => {
  try {
    const { id_funcion, id_silla, minutos_expiracion } = req.body;
    const id_usuario = req.user.id_usuario; // viene del token

    if (!id_funcion || !id_silla) {
      return res.status(400).json({
        msg: 'id_funcion e id_silla son obligatorios'
      });
    }

    const minutos = minutos_expiracion || 15; // por defecto 15 min

    // 1. Verificar que la función exista
    const [funciones] = await pool.query(
      'SELECT id_funcion, id_sala FROM funciones WHERE id_funcion = ?',
      [id_funcion]
    );
    if (funciones.length === 0) {
      return res.status(404).json({ msg: 'Función no encontrada' });
    }
    const funcion = funciones[0];

    // 2. Verificar que la silla pertenezca a la sala de esa función
    const [sillas] = await pool.query(
      'SELECT id_silla FROM sillas WHERE id_silla = ? AND id_sala = ?',
      [id_silla, funcion.id_sala]
    );
    if (sillas.length === 0) {
      return res.status(400).json({ msg: 'La silla no pertenece a la sala de la función' });
    }

    // 3. Verificar si la silla ya está vendida para esa función
    const [ticketsVendidos] = await pool.query(
      `
      SELECT id_ticket 
      FROM tickets
      WHERE id_funcion = ? 
        AND id_silla = ?
        AND UPPER(TRIM(estado)) = 'COMPRADO'
      LIMIT 1
      `,
      [id_funcion, id_silla]
    );

    if (ticketsVendidos.length > 0) {
      return res.status(400).json({
        msg: 'La silla ya está OCUPADA (ticket vendido)'
      });
    }

    // 4. Verificar si la silla ya está reservada (pendiente/confirmada y no expirada)
    const [reservasActivas] = await pool.query(
      `
      SELECT id_reserva
      FROM reservas
      WHERE id_funcion = ?
        AND id_silla = ?
        AND estado IN ('PENDIENTE', 'CONFIRMADA')
        AND expira_en > NOW()
      LIMIT 1
      `,
      [id_funcion, id_silla]
    );

    if (reservasActivas.length > 0) {
      return res.status(400).json({
        msg: 'La silla ya está RESERVADA'
      });
    }

    // 5. Crear reserva: fecha_reserva = NOW, expira_en = NOW + minutos
    const [result] = await pool.query(
      `INSERT INTO reservas (id_funcion, id_usuario, id_silla, fecha_reserva, expira_en, estado)
       VALUES (?, ?, ?, NOW(), DATE_ADD(NOW(), INTERVAL ? MINUTE), 'PENDIENTE')`,
      [id_funcion, id_usuario, id_silla, minutos]
    );

    // 🔹 Registrar en LOC
    await registrarLoc(
      id_usuario,
      'CREAR_RESERVA',
      `Reserva ${result.insertId} para función ${id_funcion}, silla ${id_silla}`
    );

    res.status(201).json({
      msg: 'Reserva creada correctamente',
      id_reserva: result.insertId
    });

  } catch (error) {
    console.error('Error al crear reserva:', error);
    res.status(500).json({ msg: 'Error en el servidor' });
  }
};

// 🔹 Listar reservas del usuario autenticado
export const listarMisReservas = async (req, res) => {
  try {
    const id_usuario = req.user.id_usuario;

    const [rows] = await pool.query(
      `
      SELECT 
        r.id_reserva,
        r.estado,
        r.fecha_reserva,
        r.expira_en,
        f.id_funcion,
        f.fecha_hora_inicio,
        f.fecha_hora_fin,
        f.precio_base,
        p.titulo AS pelicula,
        s.id_sala,
        s.nombre AS sala,
        si.bloque,
        si.fila,
        si.numero,
        si.codigo
      FROM reservas r
      JOIN funciones f ON r.id_funcion = f.id_funcion
      JOIN peliculas p ON f.id_pelicula = p.id_pelicula
      JOIN salas s ON f.id_sala = s.id_sala
      JOIN sillas si ON r.id_silla = si.id_silla
      WHERE r.id_usuario = ?
      ORDER BY r.fecha_reserva DESC
      `,
      [id_usuario]
    );

    res.json(rows);

  } catch (error) {
    console.error('Error al listar mis reservas:', error);
    res.status(500).json({ msg: 'Error en el servidor' });
  }
};

// 🔹 Listar reservas (ADMIN/CAJERO, con filtros opcionales)
export const listarReservas = async (req, res) => {
  try {
    const { id_funcion, id_usuario } = req.query;

    let query = `
      SELECT 
        r.id_reserva,
        r.estado,
        r.fecha_reserva,
        r.expira_en,
        u.id_usuario,
        u.nombre AS nombre_usuario,
        f.id_funcion,
        f.fecha_hora_inicio,
        f.fecha_hora_fin,
        p.titulo AS pelicula,
        s.id_sala,
        s.nombre AS sala,
        si.bloque,
        si.fila,
        si.numero,
        si.codigo
      FROM reservas r
      JOIN usuarios u ON r.id_usuario = u.id_usuario
      JOIN funciones f ON r.id_funcion = f.id_funcion
      JOIN peliculas p ON f.id_pelicula = p.id_pelicula
      JOIN salas s ON f.id_sala = s.id_sala
      JOIN sillas si ON r.id_silla = si.id_silla
    `;
    const params = [];
    const where = [];

    if (id_funcion) {
      where.push('r.id_funcion = ?');
      params.push(id_funcion);
    }

    if (id_usuario) {
      where.push('r.id_usuario = ?');
      params.push(id_usuario);
    }

    if (where.length > 0) {
      query += ' WHERE ' + where.join(' AND ');
    }

    query += ' ORDER BY r.fecha_reserva DESC';

    const [rows] = await pool.query(query, params);
    res.json(rows);

  } catch (error) {
    console.error('Error al listar reservas:', error);
    res.status(500).json({ msg: 'Error en el servidor' });
  }
};

// 🔹 Cancelar reserva
export const cancelarReserva = async (req, res) => {
  try {
    const { id } = req.params;
    const user = req.user;

    // Obtener reserva
    const [rows] = await pool.query(
      'SELECT * FROM reservas WHERE id_reserva = ?',
      [id]
    );
    if (rows.length === 0) {
      return res.status(404).json({ msg: 'Reserva no encontrada' });
    }

    const reserva = rows[0];

    // Solo el mismo usuario o ADMIN/CAJERO pueden cancelarla
    if (user.rol === 'CLIENTE' && reserva.id_usuario !== user.id_usuario) {
      return res.status(403).json({ msg: 'No puedes cancelar esta reserva' });
    }

    if (reserva.estado !== 'PENDIENTE') {
      return res.status(400).json({ msg: 'Solo se pueden cancelar reservas en estado PENDIENTE' });
    }

    await pool.query(
      `UPDATE reservas
       SET estado = 'CANCELADA'
       WHERE id_reserva = ?`,
      [id]
    );

    // 🔹 Registrar en LOC
    await registrarLoc(
      user.id_usuario,
      'CANCELAR_RESERVA',
      `Reserva ${id} cancelada`
    );

    res.json({ msg: 'Reserva cancelada' });

  } catch (error) {
    console.error('Error al cancelar reserva:', error);
    res.status(500).json({ msg: 'Error en el servidor' });
  }
};

// 🔹 Confirmar reserva (sin crear ticket todavía)
export const confirmarReserva = async (req, res) => {
  try {
    const { id } = req.params;
    const user = req.user;

    const [rows] = await pool.query(
      'SELECT * FROM reservas WHERE id_reserva = ?',
      [id]
    );
    if (rows.length === 0) {
      return res.status(404).json({ msg: 'Reserva no encontrada' });
    }

    const reserva = rows[0];

    // Solo el cliente dueño de la reserva o ADMIN/CAJERO
    if (user.rol === 'CLIENTE' && reserva.id_usuario !== user.id_usuario) {
      return res.status(403).json({ msg: 'No puedes confirmar esta reserva' });
    }

    if (reserva.estado !== 'PENDIENTE') {
      return res.status(400).json({ msg: 'Solo se pueden confirmar reservas en estado PENDIENTE' });
    }

    // Verificar si la reserva ya expiró
    const [check] = await pool.query(
      'SELECT NOW() > expira_en AS expirada FROM reservas WHERE id_reserva = ?',
      [id]
    );
    if (check[0].expirada) {
      return res.status(400).json({ msg: 'La reserva ya expiró' });
    }

    // Verificar que la silla NO fue vendida mientras tanto
    const [tickets] = await pool.query(
      `SELECT 1 FROM tickets
       WHERE id_funcion = ? AND id_silla = ? AND estado = 'COMPRADO'
       LIMIT 1`,
      [reserva.id_funcion, reserva.id_silla]
    );
    if (tickets.length > 0) {
      return res.status(400).json({ msg: 'La silla ya fue ocupada (ticket vendido)' });
    }

    // Actualizar estado a CONFIRMADA
    await pool.query(
      `UPDATE reservas
       SET estado = 'CONFIRMADA'
       WHERE id_reserva = ?`,
      [id]
    );

    // 🔹 Registrar en LOC
    await registrarLoc(
      user.id_usuario,
      'CONFIRMAR_RESERVA',
      `Reserva ${id} confirmada (lista para generar ticket)`
    );

    res.json({ msg: 'Reserva confirmada (lista para generar ticket)' });

  } catch (error) {
    console.error('Error al confirmar reserva:', error);
    res.status(500).json({ msg: 'Error en el servidor' });
  }
};

// 🔹 Disponibilidad de sillas para una función
export const disponibilidadFuncion = async (req, res) => {
  try {
    const { id_funcion } = req.params;

    // Verificar que la función exista y obtener su sala
    const [funciones] = await pool.query(
      'SELECT id_funcion, id_sala FROM funciones WHERE id_funcion = ?',
      [id_funcion]
    );
    if (funciones.length === 0) {
      return res.status(404).json({ msg: 'Función no encontrada' });
    }
    const funcion = funciones[0];

    // Traer todas las sillas de la sala y su estado para esa función
    const [rows] = await pool.query(
      `
      SELECT 
        si.id_silla,
        si.bloque,
        si.fila,
        si.numero,
        si.codigo,
        CASE
          WHEN t.id_ticket IS NOT NULL AND t.estado = 'COMPRADO' THEN 'OCUPADA'
          WHEN r.id_reserva IS NOT NULL 
               AND r.estado IN ('PENDIENTE','CONFIRMADA')
               AND r.expira_en > NOW() THEN 'RESERVADA'
          ELSE 'LIBRE'
        END AS estado
      FROM sillas si
      JOIN salas sa ON si.id_sala = sa.id_sala
      JOIN funciones f ON f.id_sala = sa.id_sala
      LEFT JOIN tickets t 
        ON t.id_funcion = f.id_funcion
       AND t.id_silla = si.id_silla
       AND t.estado = 'COMPRADO'
      LEFT JOIN reservas r
        ON r.id_funcion = f.id_funcion
       AND r.id_silla = si.id_silla
       AND r.estado IN ('PENDIENTE','CONFIRMADA')
       AND r.expira_en > NOW()
      WHERE f.id_funcion = ?
      ORDER BY si.bloque, si.fila, si.numero
      `,
      [id_funcion]
    );

    res.json({
      id_funcion: funcion.id_funcion,
      id_sala: funcion.id_sala,
      sillas: rows
    });

  } catch (error) {
    console.error('Error al obtener disponibilidad:', error);
    res.status(500).json({ msg: 'Error en el servidor' });
  }
};
