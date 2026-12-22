const express = require('express');
const path = require('path');
const crearRecurso = require('./rutas/crearRecurso');

const app = express();
const PUERTO = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

app.use('/api/reservas', crearRecurso('reservas', ['godot', 'unity', 'unreal']));
app.use('/api/tickets', crearRecurso('tickets', ['mysql', 'ssh', 'hosting']));

app.use('/api', (req, res) => res.status(404).json({ error: 'Ruta no encontrada' }));

// JSON mal formado u otros errores
app.use((err, req, res, next) => {
  const estado = err.status || 500;
  res.status(estado).json({ error: estado === 400 ? 'JSON no válido' : 'Error interno del servidor' });
});

app.listen(PUERTO, () => console.log(`Servidor en http://localhost:${PUERTO}`));
