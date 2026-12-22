const express = require('express');
const fs = require('fs');
const path = require('path');

// Crea las rutas CRUD de un recurso guardado en data/<nombre>.json
module.exports = (nombre, serviciosValidos) => {
  const router = express.Router();
  const archivo = path.join(__dirname, '..', 'data', `${nombre}.json`);
  const leer = () => JSON.parse(fs.readFileSync(archivo, 'utf8'));
  const guardar = (datos) => fs.writeFileSync(archivo, JSON.stringify(datos, null, 2));

  const texto = (v) => (typeof v === 'string' ? v.trim() : '');

  const validar = (body = {}) => {
    const datos = {
      nombre: texto(body.nombre),
      correo: texto(body.correo),
      servicio: texto(body.servicio),
      mensaje: texto(body.mensaje)
    };
    const errores = {};
    if (!datos.nombre) errores.nombre = 'El nombre es obligatorio.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(datos.correo)) errores.correo = 'Correo no válido.';
    if (!serviciosValidos.includes(datos.servicio)) errores.motor = 'Seleccione una opción válida.';
    if (!datos.mensaje) errores.mensaje = 'La descripción es obligatoria.';
    return { datos, errores };
  };

  const noExiste = (res) => res.status(404).json({ error: 'Registro no encontrado' });

  router.get('/', (req, res) => res.status(200).json(leer()));

  router.get('/:id', (req, res) => {
    const registro = leer().find((r) => r.id === Number(req.params.id));
    if (!registro) return noExiste(res);
    res.status(200).json(registro);
  });

  router.post('/', (req, res) => {
    const { datos, errores } = validar(req.body);
    if (Object.keys(errores).length) return res.status(400).json({ error: 'Datos no válidos', errores });

    const lista = leer();
    const id = lista.reduce((max, r) => Math.max(max, r.id), 0) + 1;
    const nuevo = { id, ...datos, fecha: new Date().toISOString() };
    guardar([...lista, nuevo]);
    res.status(201).json(nuevo);
  });

  router.put('/:id', (req, res) => {
    const lista = leer();
    const i = lista.findIndex((r) => r.id === Number(req.params.id));
    if (i === -1) return noExiste(res);

    const { datos, errores } = validar(req.body);
    if (Object.keys(errores).length) return res.status(400).json({ error: 'Datos no válidos', errores });

    lista[i] = { ...lista[i], ...datos };
    guardar(lista);
    res.status(200).json(lista[i]);
  });

  router.delete('/:id', (req, res) => {
    const lista = leer();
    const restantes = lista.filter((r) => r.id !== Number(req.params.id));
    if (restantes.length === lista.length) return noExiste(res);
    guardar(restantes);
    res.status(204).end();
  });

  return router;
};
