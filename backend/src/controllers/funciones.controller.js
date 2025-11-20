// src/controllers/funciones.controller.js
import { pool } from '../config/db.js';

// ✅ Crear función (película + sala + horario)
export const crearFuncion = async (req, res) => {
  try {
    const { id_pelicula, id_sala, fecha_hora_inicio, fecha_hora_fin, precio_base } = req.body;

    if (!id_pelicula || !id_sala || !fecha_hora_inicio || !precio_base) {
      return res.status(400).json({
        msg: 'id_pelicula, id_sala, fecha_hora_inicio y precio_base son obligatorios'
      });
    }

    // Verificar que la película exista
    const [peliculas] = await pool.query(
      'SELECT id_pelicula, titulo FROM peliculas WHERE id_pelicula = ?',
      [id_pelicula]
    );
    if (peliculas.length === 0) {
      return res.status(404).json({ msg: 'Película no encontrada' });
    }

    // Verificar que la sala exista
    const [salas] = await pool.query(
      'SELECT id_sala, nombre FROM salas WHERE id_sala = ?',
      [id_sala]
    );
    if (salas.length === 0) {
      return res.status(404).json({ msg: 'Sala no encontrada' });
    }

    // Insertar función
    const [result] = await pool.query(
      `INSERT INTO funciones (id_pelicula, id_sala, fecha_hora_inicio, fecha_hora_fin, precio_base)
       VALUES (?, ?, ?, ?, ?)`,
      [id_pelicula, id_sala, fecha_hora_inicio, fecha_hora_fin || null, precio_base]
    );

    res.status(201).json({
      msg: 'Función creada correctamente',
      id_funcion: result.insertId
    });

  } catch (error) {
    console.error('Error al crear función:', error);
    res.status(500).json({ msg: 'Error en el servidor' });
  }
};

// ✅ Listar funciones (con joins a película y sala, y filtros opcionales)
export const listarFunciones = async (req, res) => {
  try {
    const { id_pelicula, id_sala } = req.query;

    let query = `
      SELECT 
        f.id_funcion,
        f.fecha_hora_inicio,
        f.fecha_hora_fin,
        f.precio_base,
        p.id_pelicula,
        p.titulo AS pelicula,
        s.id_sala,
        s.nombre AS sala
      FROM funciones f
      JOIN peliculas p ON f.id_pelicula = p.id_pelicula
      JOIN salas s ON f.id_sala = s.id_sala
    `;
    const params = [];
    const where = [];

    if (id_pelicula) {
      where.push('f.id_pelicula = ?');
      params.push(id_pelicula);
    }

    if (id_sala) {
      where.push('f.id_sala = ?');
      params.push(id_sala);
    }

    if (where.length > 0) {
      query += ' WHERE ' + where.join(' AND ');
    }

    query += ' ORDER BY f.fecha_hora_inicio ASC';

    const [rows] = await pool.query(query, params);
    res.json(rows);

  } catch (error) {
    console.error('Error al listar funciones:', error);
    res.status(500).json({ msg: 'Error en el servidor' });
  }
};

// ✅ Obtener una función por ID
export const obtenerFuncion = async (req, res) => {
  try {
    const { id } = req.params;

    const [rows] = await pool.query(
      `
      SELECT 
        f.id_funcion,
        f.fecha_hora_inicio,
        f.fecha_hora_fin,
        f.precio_base,
        p.id_pelicula,
        p.titulo AS pelicula,
        s.id_sala,
        s.nombre AS sala
      FROM funciones f
      JOIN peliculas p ON f.id_pelicula = p.id_pelicula
      JOIN salas s ON f.id_sala = s.id_sala
      WHERE f.id_funcion = ?
      `,
      [id]
    );

    if (rows.length === 0) {
      return res.status(404).json({ msg: 'Función no encontrada' });
    }

    res.json(rows[0]);

  } catch (error) {
    console.error('Error al obtener función:', error);
    res.status(500).json({ msg: 'Error en el servidor' });
  }
};

// ✅ Actualizar función
export const actualizarFuncion = async (req, res) => {
  try {
    const { id } = req.params;
    const { id_pelicula, id_sala, fecha_hora_inicio, fecha_hora_fin, precio_base } = req.body;

    // Verificar que la función exista
    const [rows] = await pool.query(
      'SELECT * FROM funciones WHERE id_funcion = ?',
      [id]
    );
    if (rows.length === 0) {
      return res.status(404).json({ msg: 'Función no encontrada' });
    }

    const funcionActual = rows[0];

    let nuevoIdPelicula = id_pelicula ?? funcionActual.id_pelicula;
    let nuevoIdSala = id_sala ?? funcionActual.id_sala;

    // Si se cambia la película, verificar que exista
    if (id_pelicula) {
      const [peliculas] = await pool.query(
        'SELECT id_pelicula FROM peliculas WHERE id_pelicula = ?',
        [id_pelicula]
      );
      if (peliculas.length === 0) {
        return res.status(404).json({ msg: 'Nueva película no encontrada' });
      }
    }

    // Si se cambia la sala, verificar que exista
    if (id_sala) {
      const [salas] = await pool.query(
        'SELECT id_sala FROM salas WHERE id_sala = ?',
        [id_sala]
      );
      if (salas.length === 0) {
        return res.status(404).json({ msg: 'Nueva sala no encontrada' });
      }
    }

    await pool.query(
      `UPDATE funciones
       SET id_pelicula = ?, id_sala = ?, fecha_hora_inicio = ?, fecha_hora_fin = ?, precio_base = ?
       WHERE id_funcion = ?`,
      [
        nuevoIdPelicula,
        nuevoIdSala,
        fecha_hora_inicio ?? funcionActual.fecha_hora_inicio,
        fecha_hora_fin ?? funcionActual.fecha_hora_fin,
        precio_base ?? funcionActual.precio_base,
        id
      ]
    );

    res.json({ msg: 'Función actualizada' });

  } catch (error) {
    console.error('Error al actualizar función:', error);
    res.status(500).json({ msg: 'Error en el servidor' });
  }
};

// ✅ Eliminar función
export const eliminarFuncion = async (req, res) => {
  try {
    const { id } = req.params;

    // OJO: aquí podrías validar si ya hay reservas/tickets antes de borrar
    await pool.query('DELETE FROM funciones WHERE id_funcion = ?', [id]);

    res.json({ msg: 'Función eliminada' });

  } catch (error) {
    console.error('Error al eliminar función:', error);
    res.status(500).json({ msg: 'Error en el servidor' });
  }
};
