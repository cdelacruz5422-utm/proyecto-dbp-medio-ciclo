# DevGate

Aplicación web con front-end (HTML, CSS, JavaScript) y API REST en Node.js y Express.

## Ejecución
1. Instalar Node.js (versión 18 o superior).
2. `npm install`
3. `node server.js`
4. Abrir http://localhost:3000

## API
Recursos: `/api/reservas` y `/api/tickets`

| Método | Ruta | Éxito | Errores |
|---|---|---|---|
| GET | /api/reservas | 200 | |
| GET | /api/reservas/:id | 200 | 404 |
| POST | /api/reservas | 201 | 400 |
| PUT | /api/reservas/:id | 200 | 400, 404 |
| DELETE | /api/reservas/:id | 204 | 404 |

`/api/tickets` tiene las mismas rutas.

Ejemplo de cuerpo para POST y PUT:

```json
{ "nombre": "Ana", "correo": "ana@utm.edu.ec", "servicio": "godot", "mensaje": "2 GB de RAM" }
```

En tickets, `servicio` puede ser `mysql`, `ssh` o `hosting`; en reservas, `godot`, `unity` o `unreal`.
