// src/controllers/recomendador.controller.js
import { pool } from '../config/db.js';
import { registrarLoc } from '../utils/logger.js';

// Días de la semana en español -> índice 0-6 (0 = domingo)
const DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'miercoles', 'jueves', 'viernes', 'sábado', 'sabado'];

export const chatRecomendador = async (req, res) => {
  const { id_usuario } = req.user;
  const { mensaje } = req.body || {};

  if (!mensaje || typeof mensaje !== 'string') {
    return res.status(400).json({ msg: 'mensaje es obligatorio' });
  }

  try {
    // 1) Analizar gustos previos (géneros más vistos)
    const [rowsGeneros] = await pool.query(
      `
      SELECT p.genero, COUNT(*) AS veces
      FROM tickets t
      JOIN funciones f ON t.id_funcion = f.id_funcion
      JOIN peliculas p ON f.id_pelicula = p.id_pelicula
      WHERE t.id_usuario = ?
        AND t.estado = 'COMPRADO'
      GROUP BY p.genero
      ORDER BY veces DESC
      LIMIT 3
      `,
      [id_usuario]
    );

    const generosFavoritos = rowsGeneros.map(r => r.genero).filter(Boolean);

    // 2) Interpretar mensaje -> fecha y franja horaria
    const { fechaObjetivo, horaInicio, horaFin, etiqueta } = interpretarMensajeFechaYFranja(mensaje);

    // 3) Buscar funciones disponibles para esa fecha/franja
    const fechaISO = fechaObjetivo.toISOString().slice(0, 10); // yyyy-mm-dd

    const [funciones] = await pool.query(
      `
      SELECT 
        f.id_funcion,
        f.fecha_hora_inicio,
        p.id_pelicula,
        p.titulo,
        p.genero
      FROM funciones f
      JOIN peliculas p ON f.id_pelicula = p.id_pelicula
      WHERE DATE(f.fecha_hora_inicio) = ?
        AND TIME(f.fecha_hora_inicio) BETWEEN ? AND ?
        AND p.estado = 'EN_CARTELERA'
      ORDER BY f.fecha_hora_inicio ASC
      `,
      [fechaISO, horaInicio, horaFin]
    );

    if (funciones.length === 0) {
      const respTexto = `No encontré funciones para ${etiqueta}.\nPrueba con otro día u otra franja horaria.`;
      await registrarLoc(id_usuario, 'CHAT_RECOMENDADOR', `Sin funciones para: ${mensaje}`);
      return res.json({ respuesta: respTexto, recomendaciones: [] });
    }

    // 4) Puntuamos funciones según los géneros favoritos
    const funcionesPuntuadas = funciones.map(f => {
      let score = 1;
      const genero = f.genero || '';

      if (generosFavoritos.length > 0) {
        if (generosFavoritos[0] === genero) score += 20;
        if (generosFavoritos[1] === genero) score += 12;
        if (generosFavoritos[2] === genero) score += 8;
      }

      return { ...f, score };
    });

    funcionesPuntuadas.sort((a, b) => b.score - a.score);

    const top = funcionesPuntuadas.slice(0, 3);

    const opcionesTexto = top
      .map(f => {
        const hora = new Date(f.fecha_hora_inicio).toLocaleTimeString('es-CO', {
          hour: '2-digit',
          minute: '2-digit'
        });
        return `• ${f.titulo} (${f.genero || 'Sin género'}) a las ${hora}`;
      })
      .join('\n');

    let razon = '';
    if (generosFavoritos.length > 0) {
      razon = ` porque sueles ver películas de ${generosFavoritos.join(', ')}`;
    }

    const respuesta =
      `Para ${etiqueta} te puedo recomendar:\n` +
      `${opcionesTexto}\n\n` +
      `Estas sugerencias están basadas en tu historial de compras${razon}.`;

    await registrarLoc(
      id_usuario,
      'CHAT_RECOMENDADOR',
      `Recomendaciones generadas para mensaje: "${mensaje}" (${top.length} funciones sugeridas)`
    );

    res.json({
      respuesta,
      recomendaciones: top
    });

  } catch (error) {
    console.error('Error en chatRecomendador:', error);
    await registrarLoc(id_usuario, 'CHAT_RECOMENDADOR_ERROR', error.message);
    res.status(500).json({ msg: 'Error al generar recomendaciones' });
  }
};

// --------- Interpretar mensaje: fecha y franja -----------------

function interpretarMensajeFechaYFranja(textoRaw) {
  const texto = textoRaw.toLowerCase();

  const ahora = new Date();
  let fecha = new Date(ahora);

  // Por defecto: hoy
  let etiqueta = 'hoy';
  if (texto.includes('mañana')) {
    fecha.setDate(fecha.getDate() + 1);
    etiqueta = 'mañana';
  } else {
    // Buscar "este viernes", "el sábado", etc.
    for (const nombreDia of DIAS) {
      if (texto.includes(nombreDia)) {
        const indiceObjetivo = normalizarIndiceDia(nombreDia);
        const indiceHoy = fecha.getDay(); // 0 domingo - 6 sábado
        let diff = indiceObjetivo - indiceHoy;
        if (diff <= 0) diff += 7; // siguiente semana
        fecha.setDate(fecha.getDate() + diff);
        etiqueta = `el ${nombreDia}`;
        break;
      }
    }
  }

  // Franja horaria
  let horaInicio = '00:00:00';
  let horaFin = '23:59:59';
  if (texto.includes('noche')) {
    horaInicio = '18:00:00';
    horaFin = '23:59:59';
    etiqueta += ' en la noche';
  } else if (texto.includes('tarde')) {
    horaInicio = '13:00:00';
    horaFin = '18:00:00';
    etiqueta += ' en la tarde';
  } else if (texto.includes('mañana') || texto.includes('manana')) {
    horaInicio = '08:00:00';
    horaFin = '12:59:59';
    etiqueta += ' en la mañana';
  }

  return { fechaObjetivo: fecha, horaInicio, horaFin, etiqueta };
}

function normalizarIndiceDia(nombreDia) {
  const base = nombreDia.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  switch (base) {
    case 'domingo': return 0;
    case 'lunes': return 1;
    case 'martes': return 2;
    case 'miercoles': return 3;
    case 'jueves': return 4;
    case 'viernes': return 5;
    case 'sabado': return 6;
    default: return new Date().getDay();
  }
}
