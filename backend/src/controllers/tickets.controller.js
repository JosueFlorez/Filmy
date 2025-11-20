import { pool } from '../config/db.js';
import { registrarLoc } from '../utils/logger.js';

// 🔧 Helper: obtener si un usuario es VIP desde la BD
const obtenerEsVipUsuario = async (id_usuario) => {
  const [rows] = await pool.query(
    'SELECT es_vip FROM usuarios WHERE id_usuario = ?',
    [id_usuario]
  );

  if (!rows.length) return false;

  const v = rows[0].es_vip;
  return v === 1 || v === '1' || v === true || v === 'true';
};

// 🔧 Helper: calcular precio base y final con descuento
const calcularPrecio = async (id_funcion, id_descuento, esVip) => {
  // Traer función
  const [funciones] = await pool.query(
    'SELECT id_funcion, precio_base FROM funciones WHERE id_funcion = ?',
    [id_funcion]
  );
  if (funciones.length === 0) {
    throw new Error('Función no encontrada');
  }

  const funcion = funciones[0];
  const precio_base = Number(funcion.precio_base);

  let precio_final = precio_base;

  // (aquí podrías aplicar id_descuento si lo usas)

  // Descuento VIP 20%
  if (esVip) {
    precio_final = precio_final * 0.8;
  }

  return { precio_base, precio_final };
};

// 🔧 Helper: generar código de ticket
const generarCodigoTicket = () => {
  return (
    'T' +
    Date.now().toString(36).toUpperCase() +
    Math.random().toString(36).substring(2, 8).toUpperCase()
  );
};

// ✅ COMPRA DIRECTA (un solo ticket, sin reserva)
export const crearTicketDirecto = async (req, res) => {
  const connection = await pool.getConnection();
  try {
    const { id_funcion, id_silla, id_descuento } = req.body;
    const { id_usuario } = req.user;

    if (!id_funcion || !id_silla) {
      return res.status(400).json({
        msg: 'id_funcion e id_silla son obligatorios'
      });
    }

    await connection.beginTransaction();

    // 1. Verificar función
    const [funciones] = await connection.query(
      'SELECT id_funcion, id_sala FROM funciones WHERE id_funcion = ? FOR UPDATE',
      [id_funcion]
    );
    if (funciones.length === 0) {
      await connection.rollback();
      return res.status(404).json({ msg: 'Función no encontrada' });
    }
    const funcion = funciones[0];

    // 2. Verificar silla pertenece a la sala
    const [sillas] = await connection.query(
      'SELECT id_silla FROM sillas WHERE id_silla = ? AND id_sala = ?',
      [id_silla, funcion.id_sala]
    );
    if (sillas.length === 0) {
      await connection.rollback();
      return res.status(400).json({ msg: 'La silla no pertenece a la sala de la función' });
    }

    // 3. Verificar si silla ya está vendida
    const [ticketsExistentes] = await connection.query(
      `SELECT 1 FROM tickets
       WHERE id_funcion = ? AND id_silla = ? AND estado = 'COMPRADO'
       LIMIT 1`,
      [id_funcion, id_silla]
    );
    if (ticketsExistentes.length > 0) {
      await connection.rollback();
      return res.status(400).json({ msg: 'La silla ya está ocupada (ticket vendido)' });
    }

    // 4. Verificar reservas activas para esa silla
    const [reservasActivas] = await connection.query(
      `SELECT 1 FROM reservas
       WHERE id_funcion = ?
         AND id_silla = ?
         AND estado IN ('PENDIENTE','CONFIRMADA')
         AND expira_en > NOW()
       LIMIT 1`,
      [id_funcion, id_silla]
    );
    if (reservasActivas.length > 0) {
      await connection.rollback();
      return res.status(400).json({ msg: 'La silla está reservada actualmente' });
    }

    // 5. Saber si el usuario es VIP (desde la BD)
    const esVip = await obtenerEsVipUsuario(id_usuario);

    // 6. Calcular precios
    const { precio_base, precio_final } = await calcularPrecio(
      id_funcion,
      id_descuento || null,
      esVip
    );

    // 7. Código
    const codigo_ticket = generarCodigoTicket();

    // 8. Insertar ticket
    const [result] = await connection.query(
      `INSERT INTO tickets
       (id_funcion, id_usuario, id_silla, id_descuento, fecha_compra,
        precio_base, precio_final, estado, codigo_ticket)
       VALUES (?, ?, ?, ?, NOW(), ?, ?, 'COMPRADO', ?)`,
      [
        id_funcion,
        id_usuario,
        id_silla,
        id_descuento || null,
        precio_base,
        precio_final,
        codigo_ticket
      ]
    );

    await connection.commit();

    await registrarLoc(
      id_usuario,
      'CREAR_TICKET_DIRECTO',
      `Ticket ${result.insertId} comprado directamente para función ${id_funcion}, silla ${id_silla}`
    );

    res.status(201).json({
      msg: 'Ticket comprado correctamente',
      id_ticket: result.insertId,
      codigo_ticket,
      precio_base,
      precio_final
    });

  } catch (error) {
    console.error('Error al crear ticket directo:', error);
    if (connection) await connection.rollback();
    res.status(500).json({ msg: 'Error en el servidor', detalle: error.message });
  } finally {
    if (connection) connection.release();
  }
};

// ✅ COMPRA DESDE RESERVA (un solo ticket)
export const crearTicketDesdeReserva = async (req, res) => {
  const { id_reserva } = req.params;
  const { id_usuario } = req.user;

  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();

    // 1. Obtener la reserva + función
    const [reservas] = await connection.query(
      `SELECT r.*, f.precio_base
       FROM reservas r
       JOIN funciones f ON r.id_funcion = f.id_funcion
       WHERE r.id_reserva = ?`,
      [id_reserva]
    );

    if (reservas.length === 0) {
      await connection.rollback();
      return res.status(404).json({ msg: 'Reserva no encontrada' });
    }

    const reserva = reservas[0];

    // Validar que la reserva sea del usuario logueado
    if (reserva.id_usuario !== id_usuario) {
      await connection.rollback();
      return res
        .status(403)
        .json({ msg: 'No puedes usar una reserva que no es tuya' });
    }

    // Validar estado de la reserva
    if (reserva.estado !== 'PENDIENTE') {
      await connection.rollback();
      return res.status(400).json({
        msg: 'La reserva ya fue usada o no está disponible para compra'
      });
    }

    // 2. Ver si el usuario es VIP desde la BD
    const esVip = await obtenerEsVipUsuario(id_usuario);

    // 3. Calcular precio base y final con helper
    const { precio_base, precio_final } = await calcularPrecio(
      reserva.id_funcion,
      null,
      esVip
    );

    // 4. Generar código de ticket
    const codigo = `#${Math.random().toString(36).substring(2, 12).toUpperCase()}`;

    // 5. Insertar ticket con precio_base y precio_final
    const [resultadoInsert] = await connection.query(
      `INSERT INTO tickets
        (id_funcion, id_usuario, id_silla, id_descuento,
         precio_base, precio_final, codigo_ticket)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        reserva.id_funcion,
        id_usuario,
        reserva.id_silla,
        null,
        precio_base,
        precio_final,
        codigo
      ]
    );

    const id_ticket = resultadoInsert.insertId;

    // 6. Actualizar la reserva a 'CONFIRMADA'
    await connection.query(
      'UPDATE reservas SET estado = ? WHERE id_reserva = ?',
      ['CONFIRMADA', id_reserva]
    );

    await connection.commit();

    res.status(201).json({
      msg: 'Ticket creado correctamente',
      id_ticket,
      precio_base,
      precio_final,
      codigo_ticket: codigo
    });
  } catch (error) {
    await connection.rollback();
    console.error('Error al crear ticket desde reserva:', error);
    res.status(500).json({ msg: 'Error al crear el ticket desde la reserva' });
  } finally {
    connection.release();
  }
};

// ✅ COMPRA MÚLTIPLE DE TICKETS
export const crearTicketsMultiples = async (req, res) => {
  const connection = await pool.getConnection();
  try {
    const { id_funcion, sillas, id_descuento } = req.body;
    const { id_usuario } = req.user;

    if (!id_funcion || !Array.isArray(sillas) || sillas.length === 0) {
      return res.status(400).json({
        msg: 'id_funcion y sillas[] son obligatorios'
      });
    }

    await connection.beginTransaction();

    // 1. Verificar función
    const [funciones] = await connection.query(
      'SELECT id_funcion, id_sala FROM funciones WHERE id_funcion = ? FOR UPDATE',
      [id_funcion]
    );
    if (funciones.length === 0) {
      await connection.rollback();
      return res.status(404).json({ msg: 'Función no encontrada' });
    }
    const funcion = funciones[0];

    // Saber si el usuario es VIP desde la BD
    const esVip = await obtenerEsVipUsuario(id_usuario);

    const ticketsGenerados = [];

    for (const id_silla of sillas) {
      // 2. Verificar silla pertenece a la sala
      const [sillaValida] = await connection.query(
        'SELECT id_silla FROM sillas WHERE id_silla = ? AND id_sala = ?',
        [id_silla, funcion.id_sala]
      );
      if (sillaValida.length === 0) {
        await connection.rollback();
        return res.status(400).json({
          msg: `La silla ${id_silla} no pertenece a la sala de la función`
        });
      }

      // 3. Verificar no vendida
      const [vendida] = await connection.query(
        `SELECT 1 FROM tickets
         WHERE id_funcion = ? AND id_silla = ? AND estado = 'COMPRADO'
         LIMIT 1`,
        [id_funcion, id_silla]
      );
      if (vendida.length > 0) {
        await connection.rollback();
        return res.status(400).json({
          msg: `La silla ${id_silla} ya está ocupada`
        });
      }

      // 4. Verificar no reservada
      const [reservada] = await connection.query(
        `SELECT 1 FROM reservas
         WHERE id_funcion = ?
           AND id_silla = ?
           AND estado IN ('PENDIENTE','CONFIRMADA')
           AND expira_en > NOW()
         LIMIT 1`,
        [id_funcion, id_silla]
      );
      if (reservada.length > 0) {
        await connection.rollback();
        return res.status(400).json({
          msg: `La silla ${id_silla} está reservada`
        });
      }

      // 5. Calcular precio individual
      const { precio_base, precio_final } = await calcularPrecio(
        id_funcion,
        id_descuento || null,
        esVip
      );

      // 6. Código
      const codigo_ticket = generarCodigoTicket();

      // 7. Insertar ticket
      const [result] = await connection.query(
        `INSERT INTO tickets
         (id_funcion, id_usuario, id_silla, id_descuento, fecha_compra,
          precio_base, precio_final, estado, codigo_ticket)
         VALUES (?, ?, ?, ?, NOW(), ?, ?, 'COMPRADO', ?)`,
        [
          id_funcion,
          id_usuario,
          id_silla,
          id_descuento || null,
          precio_base,
          precio_final,
          codigo_ticket
        ]
      );

      ticketsGenerados.push({
        id_ticket: result.insertId,
        id_silla,
        codigo_ticket,
        precio_base,
        precio_final
      });
    }

    await connection.commit();

    await registrarLoc(
      id_usuario,
      'CREAR_TICKETS_MULTIPLES',
      `Compra múltiple de ${ticketsGenerados.length} tickets para función ${id_funcion}, sillas: ${ticketsGenerados
        .map(t => t.id_silla)
        .join(', ')}`
    );

    res.status(201).json({
      msg: 'Tickets comprados correctamente',
      tickets: ticketsGenerados
    });

  } catch (error) {
    console.error('Error en compra múltiple:', error);
    if (connection) await connection.rollback();
    res.status(500).json({ msg: 'Error en el servidor', detalle: error.message });
  } finally {
    if (connection) connection.release();
  }
};

// ✅ MIS TICKETS (cliente)
export const listarMisTickets = async (req, res) => {
  try {
    const id_usuario = req.user.id_usuario;

    const [rows] = await pool.query(
      `
      SELECT 
        t.id_ticket,
        t.fecha_compra,
        t.precio_base,
        t.precio_final,
        t.codigo_ticket,
        t.estado,
        f.id_funcion,
        f.fecha_hora_inicio,
        p.titulo AS pelicula,
        s.id_sala,
        s.nombre AS sala,
        si.bloque,
        si.fila,
        si.numero,
        si.codigo AS codigo_silla
      FROM tickets t
      JOIN funciones f ON t.id_funcion = f.id_funcion
      JOIN peliculas p ON f.id_pelicula = p.id_pelicula
      JOIN salas s ON f.id_sala = s.id_sala
      JOIN sillas si ON t.id_silla = si.id_silla
      WHERE t.id_usuario = ?
      ORDER BY t.fecha_compra DESC
      `,
      [id_usuario]
    );

    res.json(rows);

  } catch (error) {
    console.error('Error al listar mis tickets:', error);
    res.status(500).json({ msg: 'Error en el servidor' });
  }
};

// ✅ LISTAR TICKETS (admin/cajero, con filtros)
export const listarTickets = async (req, res) => {
  try {
    const { id_funcion, id_usuario, id_pelicula } = req.query;

    let query = `
      SELECT 
        t.id_ticket,
        t.fecha_compra,
        t.precio_base,
        t.precio_final,
        t.codigo_ticket,
        t.estado,
        u.id_usuario,
        u.nombre AS nombre_usuario,
        f.id_funcion,
        f.fecha_hora_inicio,
        p.id_pelicula,
        p.titulo AS pelicula,
        s.id_sala,
        s.nombre AS sala,
        si.bloque,
        si.fila,
        si.numero,
        si.codigo AS codigo_silla
      FROM tickets t
      JOIN usuarios u ON t.id_usuario = u.id_usuario
      JOIN funciones f ON t.id_funcion = f.id_funcion
      JOIN peliculas p ON f.id_pelicula = p.id_pelicula
      JOIN salas s ON f.id_sala = s.id_sala
      JOIN sillas si ON t.id_silla = si.id_silla
    `;
    const params = [];
    const where = [];

    if (id_funcion) {
      where.push('t.id_funcion = ?');
      params.push(id_funcion);
    }

    if (id_usuario) {
      where.push('t.id_usuario = ?');
      params.push(id_usuario);
    }

    if (id_pelicula) {
      where.push('p.id_pelicula = ?');
      params.push(id_pelicula);
    }

    if (where.length > 0) {
      query += ' WHERE ' + where.join(' AND ');
    }

    query += ' ORDER BY t.fecha_compra DESC';

    const [rows] = await pool.query(query, params);
    res.json(rows);

  } catch (error) {
    console.error('Error al listar tickets:', error);
    res.status(500).json({ msg: 'Error en el servidor' });
  }
};

// ✅ DETALLE DE UN TICKET
export const obtenerTicket = async (req, res) => {
  try {
    const { id } = req.params;
    const user = req.user;

    const [rows] = await pool.query(
      `
      SELECT 
        t.*,
        u.nombre AS nombre_usuario,
        u.email,
        f.fecha_hora_inicio,
        p.titulo AS pelicula,
        s.nombre AS sala,
        si.bloque,
        si.fila,
        si.numero,
        si.codigo AS codigo_silla
      FROM tickets t
      JOIN usuarios u ON t.id_usuario = u.id_usuario
      JOIN funciones f ON t.id_funcion = f.id_funcion
      JOIN peliculas p ON f.id_pelicula = p.id_pelicula
      JOIN salas s ON f.id_sala = s.id_sala
      JOIN sillas si ON t.id_silla = si.id_silla
      WHERE t.id_ticket = ?
      `,
      [id]
    );

    if (rows.length === 0) {
      return res.status(404).json({ msg: 'Ticket no encontrado' });
    }

    const ticket = rows[0];

    // Clientes solo pueden ver sus propios tickets
    if (user.rol === 'CLIENTE' && ticket.id_usuario !== user.id_usuario) {
      return res.status(403).json({ msg: 'No puedes ver este ticket' });
    }

    res.json(ticket);

  } catch (error) {
    console.error('Error al obtener ticket:', error);
    res.status(500).json({ msg: 'Error en el servidor' });
  }
};
