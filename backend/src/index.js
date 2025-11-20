import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { pool } from './config/db.js';

import authRoutes from './routes/auth.routes.js';
import usuariosRoutes from './routes/usuarios.routes.js';
import peliculasRoutes from './routes/peliculas.routes.js';
import salasRoutes from './routes/salas.routes.js'; 
import funcionesRoutes from './routes/funciones.routes.js';
import reservasRoutes from './routes/reservas.routes.js';
import ticketsRoutes from './routes/tickets.routes.js'; 
import reportesRoutes from './routes/reportes.routes.js';
import locRoutes from './routes/loc.routes.js';
import recomendadorRoutes from './routes/recomendador.routes.js';

dotenv.config();

const app = express();

/* ======================================================
   🔥 CORS CONFIGURADO COMPLETAMENTE (SOLUCIÓN AL PREFLIGHT)
   ====================================================== */
app.use(cors({
  origin: "*",
  methods: ["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"], 
  allowedHeaders: ["Content-Type", "Authorization"],
}));

// Manejo del preflight OPTIONS

/* ====================================================== */

app.use(express.json());

// Rutas
app.use('/api/auth', authRoutes);
app.use('/api/usuarios', usuariosRoutes);
app.use('/api/peliculas', peliculasRoutes);
app.use('/api/salas', salasRoutes);   
app.use('/api/funciones', funcionesRoutes);   
app.use('/api/reservas', reservasRoutes);  
app.use('/api/tickets', ticketsRoutes);
app.use('/api/reportes', reportesRoutes);  
app.use('/api/loc', locRoutes);
app.use('/api/recomendador', recomendadorRoutes);

// Endpoint para probar BD
app.get('/api/ping', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT 1 AS result');
    res.json({ ok: true, db: rows[0].result });
  } catch (error) {
    console.error(error);
    res.status(500).json({ ok: false, error: 'Error con la BD' });
  }
});

const PORT = process.env.PORT || 4000;

app.listen(PORT, () => {
  console.log(`Servidor escuchando en http://localhost:${PORT}`);
});
