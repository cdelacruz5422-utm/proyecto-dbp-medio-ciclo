document.addEventListener('DOMContentLoaded', () => {
  // Acordeón de preguntas frecuentes (funciona también con teclado)
  document.querySelectorAll('.item-acordeon button').forEach((boton) => {
    const panel = document.getElementById(boton.getAttribute('aria-controls'));
    panel.hidden = true;
    boton.addEventListener('click', () => {
      panel.hidden = !panel.hidden;
      boton.setAttribute('aria-expanded', String(!panel.hidden));
    });
  });

  const formulario = document.querySelector('form[data-recurso]');
  if (!formulario) return;

  const url = `/api/${formulario.dataset.recurso}`;
  const lista = document.getElementById('historial-registros');
  const aviso = document.getElementById('aviso');
  const enviar = formulario.querySelector('[type="submit"]');
  const cancelar = document.getElementById('cancelar');
  const textoEnviar = enviar.textContent;
  const campos = ['nombre', 'correo', 'motor', 'mensaje'].map((id) => document.getElementById(id));
  const [nombre, correo, motor, mensaje] = campos;
  let idEditando = null;

  const avisar = (texto, esError = false) => {
    aviso.textContent = texto;
    aviso.className = esError ? 'aviso aviso-error' : 'aviso';
  };

  // Todas las peticiones pasan por aquí para tratar los errores igual
  const pedir = async (ruta, opciones) => {
    let respuesta;
    try {
      respuesta = await fetch(ruta, opciones);
    } catch {
      throw new Error('No se pudo conectar con el servidor.');
    }
    if (respuesta.status === 204) return null;
    const datos = await respuesta.json().catch(() => ({}));
    if (!respuesta.ok) {
      const error = new Error(datos.error || `Error ${respuesta.status}`);
      error.errores = datos.errores;
      throw error;
    }
    return datos;
  };

  const marcarErrores = (errores = {}) => {
    campos.forEach((campo) => {
      campo.setAttribute('aria-invalid', String(Boolean(errores[campo.id])));
      document.getElementById(`error-${campo.id}`).textContent = errores[campo.id] || '';
    });
    const primero = campos.find((campo) => errores[campo.id]);
    if (primero) primero.focus();
  };

  const terminarEdicion = () => {
    idEditando = null;
    formulario.reset();
    marcarErrores();
    enviar.textContent = textoEnviar;
    cancelar.hidden = true;
  };

  // textContent evita que se inyecte HTML con los datos del usuario
  const crear = (etiqueta, texto, clase) => {
    const elemento = document.createElement(etiqueta);
    elemento.textContent = texto;
    if (clase) elemento.className = clase;
    return elemento;
  };

  const listar = async () => {
    try {
      const registros = await pedir(url);
      lista.replaceChildren();
      if (!registros.length) lista.append(crear('li', 'No hay registros todavía.'));
      registros.forEach((r) => {
        const opcion = [...motor.options].find((o) => o.value === r.servicio);
        const li = document.createElement('li');
        const editar = crear('button', 'Editar', 'btn-accion');
        const borrar = crear('button', 'Eliminar', 'btn-accion');
        editar.type = borrar.type = 'button';
        editar.addEventListener('click', () => cargar(r.id));
        borrar.addEventListener('click', () => eliminar(r.id));
        li.append(
          crear('strong', `#${r.id} - ${new Date(r.fecha).toLocaleString()}`),
          crear('p', `${r.nombre} (${r.correo})`),
          crear('p', `${opcion ? opcion.text : r.servicio}: ${r.mensaje}`),
          editar, borrar
        );
        lista.append(li);
      });
    } catch (error) {
      avisar(error.message, true);
    }
  };

  const cargar = async (id) => {
    try {
      const r = await pedir(`${url}/${id}`);
      marcarErrores();
      nombre.value = r.nombre;
      correo.value = r.correo;
      motor.value = r.servicio;
      mensaje.value = r.mensaje;
      idEditando = id;
      enviar.textContent = 'Guardar cambios';
      cancelar.hidden = false;
      avisar(`Editando el registro #${id}.`);
      nombre.focus();
    } catch (error) {
      avisar(error.message, true);
      listar();
    }
  };

  const eliminar = async (id) => {
    if (!confirm(`¿Eliminar el registro #${id}?`)) return;
    try {
      await pedir(`${url}/${id}`, { method: 'DELETE' });
      if (idEditando === id) terminarEdicion();
      avisar('Registro eliminado.');
    } catch (error) {
      avisar(error.message, true);
    }
    listar();
  };

  formulario.addEventListener('submit', async (evento) => {
    evento.preventDefault();
    marcarErrores();
    const datos = { nombre: nombre.value, correo: correo.value, servicio: motor.value, mensaje: mensaje.value };
    try {
      await pedir(idEditando ? `${url}/${idEditando}` : url, {
        method: idEditando ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(datos)
      });
      avisar(idEditando ? 'Registro actualizado.' : 'Registro guardado.');
      terminarEdicion();
      listar();
    } catch (error) {
      avisar(error.message, true);
      marcarErrores(error.errores);
    }
  });

  cancelar.addEventListener('click', () => { terminarEdicion(); avisar(''); });
  listar();
});
