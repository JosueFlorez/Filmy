import { pool } from '../config/db.js';

export const listarLoc = async (req, res) => {
  try {
    const { id_usuario } = req.query;

    let query = `
      SELECT 
        l.id_loc,
        l.id_usuario,
        u.nombre,
        u.email,
        l.accion,
        l.descripcion,
        l.fecha_hora,
        l.duracion_segundos
      FROM loc_sistema l
      JOIN usuarios u ON l.id_usuario = u.id_usuario
    `;
    const params = [];
    const where = [];

    if (id_usuario) {
      where.push('l.id_usuario = ?');
      params.push(id_usuario);
    }

    if (where.length > 0) {
      query += ' WHERE ' + where.join(' AND ');
    }

    query += ' ORDER BY l.fecha_hora DESC';

    const [rows] = await pool.query(query, params);
    res.json(rows);
  } catch (error) {
    console.error('Error al listar LOC:', error);
    res.status(500).json({ msg: 'Error en el servidor' });
  }
};