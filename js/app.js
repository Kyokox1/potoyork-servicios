// Arranque de la aplicación: navegación entre pantallas y respuesta a clics y formularios.
(function () {
  const I = (n) => PY.icono(n);
  const e = (s) => PY.esc(s);
  const app = document.getElementById('app');
  const $ = (s) => document.querySelector(s);

  const filtrosVacios = () => ({ q: '', cat: '', zona: '', min: '', orden: 'recomendados', hoy: false, verificados: false });
  PY.ui = { filtros: filtrosVacios(), vista: 'lista', pasos: 'cliente' };
  let paso = 0;
  let fotosNuevas = [];

  const TITULOS = { inicio: 'Inicio', buscar: 'Buscar técnicos', tecnico: 'Perfil', ingresar: 'Ingresar', 'mi-cuenta': 'Mi cuenta',
    ofrecer: 'Crear perfil', panel: 'Mi panel', planes: 'Planes', anunciar: 'Anunciar', admin: 'Administración' };

  function ruta() {
    const [camino, consulta] = location.hash.replace(/^#\/?/, '').split('?');
    const [nombre, param] = camino.split('/');
    return { nombre: PY.vistas[nombre] ? nombre : 'inicio', param, consulta: new URLSearchParams(consulta || '') };
  }

  function cabecera() {
    const r = ruta().nombre;
    const s = PY.db.sesion;
    const propio = { cliente: ['mi-cuenta', 'Mi cuenta'], tecnico: ['panel', 'Mi panel'], admin: ['admin', 'Administración'] }[PY.rol()];
    const nombre = (rol) => (s && s.rol === rol ? s : PY.cuentas[rol]).nombre.split(' ')[0];
    const vistas = [['visitante', 'Visitante'], ['cliente', `Cliente (${nombre('cliente')})`], ['tecnico', `Técnico (${nombre('tecnico')})`], ['admin', 'Administrador']];
    const link = ([h, t]) => `<a href="#/${h}" ${r === h ? 'aria-current="page"' : ''}>${t}</a>`;
    $('#cabecera').innerHTML = `
      <div class="barra-demo"><div class="contenedor"><span>Prototipo con datos de ejemplo</span>
        <label>Ver como <select data-cambio="rol">${PY.opciones(vistas, PY.rol())}</select></label>
        <button data-accion="reiniciar">${I('reiniciar')} Reiniciar</button></div></div>
      <div class="contenedor cabecera-fila">
        <a class="marca" href="#/" aria-label="Potoyork Servicios, ir al inicio"><img src="assets/logo/isotipo.png" alt=""><img src="assets/logo/logotipo-texto.png" alt="Potoyork Servicios"></a>
        <button class="icono-boton menu" data-accion="menu" aria-expanded="false" aria-controls="menu" aria-label="Abrir menú">${I('menu')}</button>
        <nav id="menu" aria-label="Principal">
          ${[['buscar', 'Buscar técnicos'], ['planes', 'Planes'], ['anunciar', 'Anunciar']].map(link).join('')}
          ${propio ? link(propio) : ''}
          ${s ? `<span class="quien">${PY.avatar(s.nombre)}<span>${e(s.nombre.split(' ')[0])}</span></span><button class="icono-boton" data-accion="salir" aria-label="Cerrar sesión" title="Cerrar sesión">${I('salir')}</button>`
              : `<a class="boton claro" href="#/ingresar">Ingresar</a><a class="boton" href="#/ofrecer">Ofrecer mis servicios</a>`}
        </nav></div>`;
  }

  // Dibuja la pantalla actual. Con "navegando" vuelve arriba.
  function pintar(navegando) {
    const r = ruta();
    const y = window.scrollY;
    cabecera();
    app.innerHTML = PY.vistas[r.nombre](r.param);
    document.title = `${TITULOS[r.nombre]} | Potoyork Servicios`;
    window.scrollTo({ top: navegando ? 0 : y, behavior: 'instant' });
    if (navegando) app.focus({ preventScroll: true });
  }

  function navegar() {
    const r = ruta();
    PY.cerrarModal();
    paso = 0; fotosNuevas = [];
    if (r.nombre === 'buscar') {
      const q = r.consulta;
      if ([...q.keys()].length) PY.ui.filtros = { ...filtrosVacios(), q: q.get('q') || '', cat: q.get('cat') || '', zona: q.get('zona') || '' };
      PY.db.metricas.busquedas++; PY.guardar();
    }
    if (r.nombre === 'tecnico') {
      const t = PY.tecnico(r.param);
      if (t && (!PY.db.sesion || PY.db.sesion.id !== t.id)) { t.vistas++; PY.guardar(); }
    }
    pintar(true);
  }

  const ir = (h) => { if (location.hash === h) navegar(); else location.hash = h; };
  const actualizarResultados = () => { $('#resultados').innerHTML = PY.resultados(); };

  function entrarDemo(rol) {
    PY.entrar(PY.cuentas[rol] || null);
    PY.aviso(rol === 'visitante' ? 'Ahora navegas como visitante' : `Entraste como ${PY.cuentas[rol].nombre}`);
  }

  function mostrarPaso(n) {
    paso = n;
    document.querySelectorAll('[data-paso]').forEach((f) => { f.hidden = Number(f.dataset.paso) !== n; });
    document.querySelectorAll('.progreso li').forEach((li, i) => li.classList.toggle('actual', i === n));
    $('[data-accion="paso"]').hidden = n === 0;
    $('[data-siguiente]').textContent = n === 2 ? 'Enviar para revisión' : 'Siguiente';
  }

  const acciones = {
    cerrar: () => PY.cerrarModal(),
    menu: (b) => { const abierto = $('#menu').classList.toggle('abierto'); b.setAttribute('aria-expanded', abierto); },
    demo: (b) => {
      entrarDemo(b.dataset.rol);
      if (ruta().nombre === 'ingresar') ir({ cliente: '#/buscar', tecnico: '#/panel', admin: '#/admin' }[b.dataset.rol]); else { PY.cerrarModal(); pintar(); }
    },
    salir: () => { PY.entrar(null); PY.aviso('Cerraste sesión'); ir('#/'); },
    social: () => { PY.entrar({ rol: 'cliente', id: PY.nuevoId('c'), nombre: 'Invitado Social' }); PY.db.metricas.clientes++; PY.guardar(); PY.aviso('Cuenta simulada creada'); ir('#/buscar'); },
    reiniciar: () => { PY.reiniciar(); PY.ui = { filtros: filtrosVacios(), vista: 'lista', pasos: 'cliente' }; PY.aviso('Datos de ejemplo restaurados'); ir('#/'); },
    pasos: (b) => { PY.ui.pasos = b.dataset.v; pintar(); },
    vista: (b) => { PY.ui.vista = b.dataset.v; actualizarResultados(); },
    limpiar: () => { PY.ui.filtros = filtrosVacios(); history.replaceState(null, '', '#/buscar'); pintar(); },
    zona: (b) => {
      if (ruta().nombre === 'buscar') { PY.ui.filtros.zona = b.dataset.zona; history.replaceState(null, '', '#/buscar'); pintar(); }
      else ir('#/buscar?zona=' + encodeURIComponent(b.dataset.zona));
    },
    pin: (b) => {
      const t = PY.tecnico(b.dataset.id);
      const mapa = b.closest('.mapa');
      mapa.querySelectorAll('.pin').forEach((p) => p.classList.toggle('elegido', p === b));
      mapa.querySelector('.mapa-ficha').innerHTML = `${PY.avatar(t.nombre)}<div><b>${e(t.nombre)}</b><span class="suave">${e(t.oficio)}</span>${PY.nota(t.id)}</div>
        <a class="boton azul" href="#/tecnico/${e(t.id)}">Ver perfil</a>`;
    },
    favorito: (b) => {
      if (PY.rol() !== 'cliente') return pedirCliente('guardar favoritos');
      const puesto = PY.alternarFavorito(b.dataset.id);
      PY.aviso(puesto ? 'Guardado en favoritos' : 'Quitado de favoritos');
      if (ruta().nombre === 'buscar') actualizarResultados(); else pintar();
    },
    contactar: (b) => {
      if (PY.rol() !== 'cliente') return pedirCliente('contactar a un técnico');
      const t = PY.tecnico(b.dataset.id);
      const canal = b.dataset.canal;
      const titulo = { whatsapp: 'Escribir por WhatsApp', llamada: 'Llamar', mensaje: 'Enviar mensaje' }[canal];
      PY.modal(titulo, `<form class="formulario" data-form="contacto" data-id="${e(t.id)}" data-canal="${canal}">
        <p>Para: <b>${e(t.nombre)}</b>${canal !== 'mensaje' ? `, celular ${e(t.telefono)} (ficticio)` : ''}</p>
        <label>${canal === 'llamada' ? 'Motivo de la llamada' : 'Mensaje'}<textarea name="texto" rows="3" required maxlength="240">Hola, vi tu perfil en Potoyork Servicios. Necesito ayuda con </textarea></label>
        <button class="boton">${canal === 'llamada' ? 'Simular llamada' : 'Enviar (simulado)'}</button></form>`);
    },
    calificar: (b) => {
      const s = PY.db.solicitudes.find((x) => x.id === b.dataset.id);
      PY.modal('Califica el trabajo', `<form class="formulario" data-form="resena" data-id="${e(s.id)}">
        <p>¿Cómo te fue con <b>${e(PY.tecnico(s.tecnicoId).nombre)}</b>?</p>
        <fieldset class="elegir-estrellas"><legend>Calificación</legend>${[5, 4, 3, 2, 1].map((n) =>
          `<input type="radio" name="estrellas" id="e${n}" value="${n}" required><label for="e${n}" title="${n} de 5">${I('estrella')}<span class="oculto">${n} estrellas</span></label>`).join('')}</fieldset>
        <label>Comentario<textarea name="texto" rows="3" required maxlength="240"></textarea></label>
        <button class="boton">Publicar calificación</button></form>`);
    },
    denunciar: (b) => PY.modal('Denunciar comentario', `<form class="formulario" data-form="denuncia" data-id="${e(b.dataset.id)}">
      <label>Motivo<select name="motivo">${PY.opciones(['Es falso', 'Contiene insultos', 'Es publicidad'])}</select></label><button class="boton">Enviar denuncia</button></form>`),
    solicitud: (b) => {
      PY.db.solicitudes.find((s) => s.id === b.dataset.id).estado = b.dataset.v;
      PY.guardar(); PY.aviso('Solicitud actualizada'); pintar();
    },
    contratar: () => {
      if (PY.rol() !== 'tecnico') return PY.modal('Necesitas una cuenta de técnico', `<p>La membresía es para quienes ofrecen servicios.</p>
        <button class="boton ancho" data-accion="demo" data-rol="tecnico">Entrar como Carlos (ejemplo)</button><a class="boton claro ancho" href="#/ofrecer">Crear mi perfil</a>`);
      PY.modal('Elige tu plan', `<form class="formulario" data-form="plan">
        <label class="casilla"><input type="radio" name="periodo" value="mensual" checked> Mensual: ${PY.bs(PY.precios.mensual)}</label>
        <label class="casilla"><input type="radio" name="periodo" value="trimestral"> Trimestral: ${PY.bs(PY.precios.trimestral)}</label>
        <button class="boton">Continuar al pago</button></form>`);
    },
    'pagar-plan': (b) => {
      const t = PY.tecnico(PY.db.sesion.id);
      t.plan = 'destacado';
      PY.pagar(t.nombre, 'Membresía destacada ' + b.dataset.v, PY.precios[b.dataset.v]);
      PY.cerrarModal(); PY.aviso('Pago simulado. Tu plan Destacado está activo'); ir('#/panel');
    },
    'pagar-anuncio': () => {
      const a = PY.ui.anuncioNuevo;
      if (!a) return;
      PY.db.anuncios.push(a); PY.ui.anuncioNuevo = null;
      PY.pagar(a.negocio, 'Espacio publicitario mensual', PY.precios.anuncio);
      PY.cerrarModal(); PY.aviso('Anuncio enviado. El administrador debe publicarlo'); ir('#/');
    },
    'quitar-foto': (b) => { PY.tecnico(PY.db.sesion.id).fotos.splice(Number(b.dataset.i), 1); PY.guardar(); PY.aviso('Foto quitada'); pintar(); },
    paso: (b) => mostrarPaso(paso + Number(b.dataset.v)),
    ejemplo: () => {
      const f = $('[data-form="registro"]');
      const datos = { nombre: 'Mario Choque', telefono: '700 000 99', cat: 'electricidad', oficio: 'Electricista domiciliario', especialidades: 'Instalaciones, Iluminación',
        experiencia: 5, descripcion: 'Instalo y reparo sistemas eléctricos en casas y tiendas.', zona: 'San Benito', horario: 'Lunes a sábado, 9:00 a 18:00', servicio: 'Visita y diagnóstico', desde: 40 };
      Object.entries(datos).forEach(([k, v]) => { f.elements[k].value = v; });
      f.elements.acepto.checked = true;
      PY.aviso('Datos de ejemplo cargados');
    },
    verificar: (b) => {
      PY.tecnico(b.dataset.id).estado = b.dataset.v; PY.guardar();
      PY.aviso(b.dataset.v === 'publicado' ? 'Perfil aprobado y publicado' : 'Perfil rechazado'); pintar();
    },
    moderar: (b) => {
      PY.db.resenas.find((r) => r.id === b.dataset.id).estado = b.dataset.v; PY.guardar();
      PY.aviso(b.dataset.v === 'oculta' ? 'Comentario ocultado' : 'Comentario conservado'); pintar();
    },
    anuncio: (b) => {
      PY.db.anuncios.find((a) => a.id === b.dataset.id).estado = b.dataset.v; PY.guardar();
      PY.aviso(b.dataset.v === 'activo' ? 'Anuncio publicado' : 'Anuncio pausado'); pintar();
    },
    'borrar-categoria': (b) => { PY.db.categorias = PY.db.categorias.filter((c) => c.id !== b.dataset.id); PY.guardar(); PY.aviso('Categoría eliminada'); pintar(); },
  };

  function pedirCliente(para) {
    PY.modal('Ingresa para continuar', `<p>Necesitas una cuenta de cliente para ${para}.</p>
      <button class="boton ancho" data-accion="demo" data-rol="cliente">Entrar como María (ejemplo)</button>
      <a class="boton claro ancho" href="#/ingresar">Crear una cuenta</a>`);
  }

  const formularios = {
    buscar: (d) => ir(`#/buscar?q=${encodeURIComponent(d.get('q'))}&zona=${encodeURIComponent(d.get('zona'))}`),
    ingreso: (d) => {
      PY.entrar({ rol: 'cliente', id: PY.nuevoId('c'), nombre: d.get('nombre').trim() });
      PY.db.metricas.clientes++; PY.guardar(); PY.aviso('Cuenta creada'); ir('#/buscar');
    },
    contacto: (d, f) => {
      PY.contactar(f.dataset.id, f.dataset.canal, d.get('texto').trim());
      PY.cerrarModal(); PY.aviso('Contacto registrado (simulado). Míralo en “Mi cuenta”'); pintar();
    },
    resena: (d, f) => { PY.calificar(f.dataset.id, Number(d.get('estrellas')), d.get('texto').trim()); PY.cerrarModal(); PY.aviso('Calificación publicada'); pintar(); },
    denuncia: (d, f) => {
      const r = PY.db.resenas.find((x) => x.id === f.dataset.id);
      r.estado = 'denunciada'; r.motivo = d.get('motivo'); PY.guardar(); PY.cerrarModal(); PY.aviso('Denuncia enviada al administrador'); pintar();
    },
    plan: (d) => { const p = d.get('periodo'); PY.pagoQR('Membresía destacada ' + p, PY.precios[p], 'pagar-plan', `data-v="${p}"`); },
    anuncio: (d) => {
      PY.ui.anuncioNuevo = { id: PY.nuevoId('a'), negocio: d.get('negocio').trim(), titulo: d.get('titulo').trim(), texto: d.get('texto').trim(), estado: 'pendiente' };
      PY.pagoQR('Espacio publicitario mensual', PY.precios.anuncio, 'pagar-anuncio');
    },
    editar: (d) => {
      const t = PY.tecnico(PY.db.sesion.id);
      ['descripcion', 'horario', 'telefono', 'zona'].forEach((k) => { t[k] = d.get(k).trim(); });
      if (t.estado === 'rechazado') t.estado = 'pendiente';
      PY.guardar(); PY.aviso('Cambios guardados'); pintar();
    },
    categoria: (d) => {
      const nombre = d.get('nombre').trim();
      if (!nombre) return;
      if (PY.db.categorias.some((c) => c.nombre.toLowerCase() === nombre.toLowerCase())) return PY.aviso('Esa categoría ya existe');
      PY.db.categorias.push({ id: PY.nuevoId('cat'), nombre, icono: 'maletin', claves: '' }); PY.guardar(); PY.aviso('Categoría agregada'); pintar();
    },
    registro: (d, f) => {
      const invalido = [...f.querySelector(`[data-paso="${paso}"]`).querySelectorAll('input, select, textarea')].find((c) => !c.checkValidity());
      if (invalido) return invalido.reportValidity();
      if (paso < 2) return mostrarPaso(paso + 1);
      const id = PY.nuevoId('t');
      const v = (k) => d.get(k).trim();
      PY.db.tecnicos.push({
        id, nombre: v('nombre'), telefono: v('telefono'), cat: v('cat'), oficio: v('oficio'),
        especialidades: v('especialidades').split(',').map((x) => x.trim()).filter(Boolean),
        experiencia: Number(v('experiencia')), descripcion: v('descripcion'), zona: v('zona'),
        cobertura: d.getAll('cobertura').filter((z) => z !== v('zona')), horario: v('horario'),
        precios: [{ servicio: v('servicio'), desde: Number(v('desde')) }], fotos: fotosNuevas,
        plan: 'basico', disponible: true, estado: 'pendiente', vistas: 0,
      });
      PY.entrar({ rol: 'tecnico', id, nombre: v('nombre') });
      if (!PY.guardar()) PY.aviso('El navegador no pudo guardar las fotos'); else PY.aviso('Perfil enviado para revisión');
      ir('#/panel');
    },
  };

  const cambios = {
    rol: (c) => {
      entrarDemo(c.value);
      ir({ visitante: '#/', cliente: '#/mi-cuenta', tecnico: '#/panel', admin: '#/admin' }[c.value]);
    },
    disponible: (c) => { PY.tecnico(PY.db.sesion.id).disponible = c.checked; PY.guardar(); PY.aviso(c.checked ? 'Apareces como disponible' : 'Apareces sin cupo hoy'); },
    'fotos-registro': async (c) => {
      const archivos = [...c.files].slice(0, PY.limiteFotos);
      if (c.files.length > PY.limiteFotos) PY.aviso(`El plan Básico permite ${PY.limiteFotos} fotos`);
      try { fotosNuevas = await Promise.all(archivos.map(PY.leerFoto)); } catch (err) { return PY.aviso('Elige archivos de imagen (JPG o PNG)'); }
      $('#previas').innerHTML = fotosNuevas.map((f, i) => PY.foto({ cat: '' }, f, i)).join('');
    },
    'foto-panel': async (c) => {
      if (!c.files[0]) return;
      const t = PY.tecnico(PY.db.sesion.id);
      try { t.fotos.push(await PY.leerFoto(c.files[0])); } catch (err) { return PY.aviso('Elige un archivo de imagen (JPG o PNG)'); }
      if (!PY.guardar()) { t.fotos.pop(); return PY.aviso('No queda espacio en el navegador para más fotos'); }
      PY.aviso('Foto agregada'); pintar();
    },
  };

  document.addEventListener('click', (ev) => {
    const b = ev.target.closest('[data-accion]');
    if (b) acciones[b.dataset.accion](b);
    else if (ev.target.closest('#menu a')) $('#menu').classList.remove('abierto');
  });
  // Los elementos del mapa son SVG: se activan también con Enter o barra espaciadora.
  document.addEventListener('keydown', (ev) => {
    const b = ev.target.closest && ev.target.closest('svg [data-accion]');
    if (b && (ev.key === 'Enter' || ev.key === ' ')) { ev.preventDefault(); acciones[b.dataset.accion](b); }
  });
  document.addEventListener('submit', (ev) => {
    ev.preventDefault();
    const f = ev.target;
    if (f.dataset.form) formularios[f.dataset.form](new FormData(f), f);
  });
  document.addEventListener('change', (ev) => {
    const c = ev.target.closest('[data-cambio]');
    if (c) cambios[c.dataset.cambio](c);
  });
  // Filtros de búsqueda: se aplican al instante.
  document.addEventListener('input', (ev) => {
    const f = ev.target.closest('[data-filtros]');
    if (!f) return;
    const c = ev.target;
    PY.ui.filtros[c.name] = c.type === 'checkbox' ? c.checked : c.value;
    history.replaceState(null, '', '#/buscar'); // al volver atrás se conservan los filtros
    actualizarResultados();
  });

  $('.salto').addEventListener('click', (ev) => { ev.preventDefault(); app.focus(); });
  window.addEventListener('hashchange', navegar);
  navegar();
})();
