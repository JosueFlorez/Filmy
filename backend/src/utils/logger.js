import { pool } from '../config/db.js';

/**
 * Registra una acción en la tabla loc_sistema
 * @param {number} id_usuario
 * @param {string} accion - texto corto, ej: 'LOGIN', 'CREAR_TICKET'
 * @param {string} descripcion - detalle de lo que se hizo
 * @param {number|null} duracion_segundos - opcional
 */
export const registrarLoc = async (id_usuario, accion, descripcion = null, duracion_segundos = null) => {
  try {
    await pool.query(
      `INSERT INTO loc_sistema (id_usuario, accion, descripcion, duracion_segundos)
       VALUES (?, ?, ?, ?)`,
      [id_usuario, accion, descripcion, duracion_segundos]
    );
  } catch (error) {
    console.error('Error registrando LOC:', error);
    // No hacemos throw para no romper la operación principal
  }
};