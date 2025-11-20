// src/controllers/salas.controller.js
import { pool } from '../config/db.js';

// 🔧 Función interna para generar las sillas de una sala
const generarSillasParaSala = async (id_sala, filas, sillasPorFila) => {
  // BLOQUE 1 y BLOQUE 2
  for (let bloque = 1; bloque <= 2; bloque++) {
    for (let i = 0; i < filas; i++) {
      const filaLetra = String.fromCharCode(65 + i); // 65 = 'A'
      for (let numero = 1; numero <= sillasPorFila; numero++) {
        const codigo = `B${bloque}${filaLetra}${numero}`; // Ej: B1A1, B2M10
        await pool.query(
          `INSERT INTO sillas (id_sala, bloque, fila, numero, codigo)
           VALUES (?, ?, ?, ?, ?)`,
          [id_sala, bloque, filaLetra, numero, codigo]
        );
      }
    }
  }
};

// ✅ Crear sala (y sus sillas)
export const crearSala = async (req, res) => {
  try {
    const { nombre, filas, sillas_por_fila } = req.body;

    if (!nombre || !filas || !sillas_por_fila) {
      return res.status(400).json({
        msg: 'nombre, filas y sillas_por_fila son obligatorios'
      });
    }

    // capacidad = filas * sillas_por_fila * 2 (bloques)
    const capacidad = filas * sillas_por_fila * 2;

    const [result] = await pool.query(
      `INSERT INTO salas (nombre, capacidad, filas, sillas_por_fila)
       VALUES (?, ?, ?, ?)`,
      [nombre, capacidad, filas, sillas_por_fila]
    );

    const id_sala = result.insertId;

    // Generar automáticamente las sillas de la sala
    await generarSillasParaSala(id_sala, filas, sillas_por_fila);

    res.status(201).json({
      msg: 'Sala creada y sillas generadas',
      id_sala,
      capacidad
    });

  } catch (error) {
    console.error('Error al crear sala:', error);
    res.status(500).json({ msg: 'Error en el servidor' });
  }
};

// ✅ Listar todas las salas
export const listarSalas = async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM salas');
    res.json(rows);
  } catch (error) {
    console.error('Error al listar salas:', error);
    res.status(500).json({ msg: 'Error en el servidor' });
  }
};

// ✅ Obtener una sala por ID
export const obtenerSala = async (req, res) => {
  try {
    const { id } = req.params;
    const [rows] = await pool.query('SELECT * FROM salas WHERE id_sala = ?', [id]);

    if (rows.length === 0) {
      return res.status(404).json({ msg: 'Sala no encontrada' });
    }

    res.json(rows[0]);

  } catch (error) {
    console.error('Error al obtener sala:', error);
    res.status(500).json({ msg: 'Error en el servidor' });
  }
};

// ✅ Listar sillas de una sala
export const listarSillasPorSala = async (req, res) => {
  try {
    const { id } = req.params;

    const [salaRows] = await pool.query('SELECT * FROM salas WHERE id_sala = ?', [id]);
    if (salaRows.length === 0) {
      return res.status(404).json({ msg: 'Sala no encontrada' });
    }

    const [sillas] = await pool.query(
      `SELECT id_silla, bloque, fila, numero, codigo
       FROM sillas
       WHERE id_sala = ?
       ORDER BY bloque, fila, numero`,
      [id]
    );

    res.json({
      sala: salaRows[0],
      sillas
    });

  } catch (error) {
    console.error('Error al listar sillas:', error);
    res.status(500).json({ msg: 'Error en el servidor' });
  }
};

// ✅ Actualizar sala (NO regenera sillas)
export const actualizarSala = async (req, res) => {
  try {
    const { id } = req.params;
    const { nombre } = req.body;

    const [rows] = await pool.query('SELECT * FROM salas WHERE id_sala = ?', [id]);
    if (rows.length === 0) {
      return res.status(404).json({ msg: 'Sala no encontrada' });
    }

    const salaActual = rows[0];

    await pool.query(
      `UPDATE salas
       SET nombre = ?
       WHERE id_sala = ?`,
      [nombre ?? salaActual.nombre, id]
    );

    res.json({ msg: 'Sala actualizada' });

  } catch (error) {
    console.error('Error al actualizar sala:', error);
    res.status(500).json({ msg: 'Error en el servidor' });
  }
};

// ✅ Eliminar sala (se borran sillas en cascada)
export const eliminarSala = async (req, res) => {
  try {
    const { id } = req.params;

    await pool.query('DELETE FROM salas WHERE id_sala = ?', [id]);

    res.json({ msg: 'Sala eliminada (y sus sillas en cascada)' });

  } catch (error) {
    console.error('Error al eliminar sala:', error);
    res.status(500).json({ msg: 'Error en el servidor' });
  }
};
