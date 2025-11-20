import { pool } from '../config/db.js';

// Crear película
export const crearPelicula = async (req, res) => {
  try {
    const { titulo, sinopsis, duracion_min, clasificacion, genero, poster_url, estado } = req.body;

    if (!titulo) {
      return res.status(400).json({ msg: 'El título es obligatorio' });
    }

    const [result] = await pool.query(
      `INSERT INTO peliculas (titulo, sinopsis, duracion_min, clasificacion, genero, poster_url, estado)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        titulo,
        sinopsis || null,
        duracion_min || null,
        clasificacion || null,
        genero || null,
        poster_url || null,
        estado || 'EN_CARTELERA'
      ]
    );

    res.status(201).json({ msg: 'Película creada', id_pelicula: result.insertId });
  } catch (error) {
    console.error(error);
    res.status(500).json({ msg: 'Error en el servidor' });
  }
};

// Listar películas
export const listarPeliculas = async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM peliculas');
    res.json(rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ msg: 'Error en el servidor' });
  }
};

// Obtener película por id
export const obtenerPelicula = async (req, res) => {
  try {
    const { id } = req.params;
    const [rows] = await pool.query('SELECT * FROM peliculas WHERE id_pelicula = ?', [id]);

    if (rows.length === 0) {
      return res.status(404).json({ msg: 'Película no encontrada' });
    }

    res.json(rows[0]);
  } catch (error) {
    console.error(error);
    res.status(500).json({ msg: 'Error en el servidor' });
  }
};

// Actualizar película
export const actualizarPelicula = async (req, res) => {
  try {
    const { id } = req.params;
    const { titulo, sinopsis, duracion_min, clasificacion, genero, poster_url, estado } = req.body;

    const [rows] = await pool.query('SELECT * FROM peliculas WHERE id_pelicula = ?', [id]);
    if (rows.length === 0) {
      return res.status(404).json({ msg: 'Película no encontrada' });
    }

    const actual = rows[0];

    await pool.query(
      `UPDATE peliculas
       SET titulo = ?, sinopsis = ?, duracion_min = ?, clasificacion = ?, genero = ?, poster_url = ?, estado = ?
       WHERE id_pelicula = ?`,
      [
        titulo ?? actual.titulo,
        sinopsis ?? actual.sinopsis,
        duracion_min ?? actual.duracion_min,
        clasificacion ?? actual.clasificacion,
        genero ?? actual.genero,
        poster_url ?? actual.poster_url,
        estado ?? actual.estado,
        id
      ]
    );

    res.json({ msg: 'Película actualizada' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ msg: 'Error en el servidor' });
  }
};

// Eliminar (baja lógica) o física, según prefieras
export const eliminarPelicula = async (req, res) => {
  try {
    const { id } = req.params;
    // eliminación física:
    await pool.query('DELETE FROM peliculas WHERE id_pelicula = ?', [id]);
    res.json({ msg: 'Película eliminada' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ msg: 'Error en el servidor' });
  }
};