import { pool } from '../config/db.js';

// 🟣 Ventas por película (cantidad y total $)
export const ventasPorPelicula = async (req, res) => {
  try {
    const { fecha_inicio, fecha_fin } = req.query;

    let where = "t.estado = 'COMPRADO'";
    const params = [];

    if (fecha_inicio) {
      where += ' AND t.fecha_compra >= ?';
      params.push(fecha_inicio);
    }
    if (fecha_fin) {
      where += ' AND t.fecha_compra <= ?';
      params.push(fecha_fin);
    }

    const [rows] = await pool.query(
      `
      SELECT 
        p.id_pelicula,
        p.titulo,
        COUNT(t.id_ticket) AS cantidad_boletas,
        SUM(t.precio_final) AS total_vendido
      FROM tickets t
      JOIN funciones f ON t.id_funcion = f.id_funcion
      JOIN peliculas p ON f.id_pelicula = p.id_pelicula
      WHERE ${where}
      GROUP BY p.id_pelicula, p.titulo
      ORDER BY total_vendido DESC
      `,
      params
    );

    res.json(rows);
  } catch (error) {
    console.error('Error en ventasPorPelicula:', error);
    res.status(500).json({ msg: 'Error en el servidor' });
  }
};

// 🟣 Ventas por fecha y hora
export const ventasPorFechaHora = async (req, res) => {
  try {
    const { fecha_inicio, fecha_fin } = req.query;

    let where = "t.estado = 'COMPRADO'";
    const params = [];

    if (fecha_inicio) {
      where += ' AND t.fecha_compra >= ?';
      params.push(fecha_inicio);
    }
    if (fecha_fin) {
      where += ' AND t.fecha_compra <= ?';
      params.push(fecha_fin);
    }

    const [rows] = await pool.query(
      `
      SELECT 
        DATE(t.fecha_compra) AS fecha,
        HOUR(t.fecha_compra) AS hora,
        COUNT(t.id_ticket) AS cantidad_boletas,
        SUM(t.precio_final) AS total_vendido
      FROM tickets t
      WHERE ${where}
      GROUP BY DATE(t.fecha_compra), HOUR(t.fecha_compra)
      ORDER BY fecha DESC, hora DESC
      `,
      params
    );

    res.json(rows);
  } catch (error) {
    console.error('Error en ventasPorFechaHora:', error);
    res.status(500).json({ msg: 'Error en el servidor' });
  }
};

// 🟣 Ventas por cliente VIP
export const ventasPorClienteVip = async (req, res) => {
  try {
    const { fecha_inicio, fecha_fin } = req.query;

    let where = "t.estado = 'COMPRADO' AND u.es_vip = 1";
    const params = [];

    if (fecha_inicio) {
      where += ' AND t.fecha_compra >= ?';
      params.push(fecha_inicio);
    }
    if (fecha_fin) {
      where += ' AND t.fecha_compra <= ?';
      params.push(fecha_fin);
    }

    const [rows] = await pool.query(
      `
      SELECT 
        u.id_usuario,
        u.nombre,
        u.email,
        COUNT(t.id_ticket) AS cantidad_boletas,
        SUM(t.precio_final) AS total_vendido
      FROM tickets t
      JOIN usuarios u ON t.id_usuario = u.id_usuario
      WHERE ${where}
      GROUP BY u.id_usuario, u.nombre, u.email
      ORDER BY total_vendido DESC
      `,
      params
    );

    res.json(rows);
  } catch (error) {
    console.error('Error en ventasPorClienteVip:', error);
    res.status(500).json({ msg: 'Error en el servidor' });
  }
};