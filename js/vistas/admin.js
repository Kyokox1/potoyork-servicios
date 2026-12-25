// Panel del administrador: indicadores, verificación, moderación, categorías, anuncios y pagos.
(function () {
  const e = (s) => PY.esc(s);
  const boton = (accion, id, txt, v, clase = '') => `<button class="boton ${clase}" data-accion="${accion}" data-id="${e(id)}" data-v="${v}">${txt}</button>`;
  const barras = (titulo, datos) => {
    const max = Math.max(...datos.map((d) => d[1]), 1);
    return `<div class="caja"><h2>${titulo}</h2><ul class="barras">${datos.map(([n, v]) =>
      `<li><span>${e(n)}</span><span class="barra"><i style="width:${(v / max) * 100}%"></i></span><b>${v}</b></li>`).join('')}</ul></div>`;
  };

  const secciones = {
    resumen() {
      const db = PY.db;
      const ingresos = db.pagos.reduce((s, p) => s + p.monto, 0);
      const ind = [[db.metricas.clientes, 'Clientes registrados'], [PY.publicados().length, 'Técnicos publicados'], [db.metricas.busquedas, 'Búsquedas'],
        [db.metricas.contactos, 'Contactos'], [db.resenas.filter((r) => r.estado !== 'oculta').length, 'Calificaciones'], [PY.bs(ingresos), 'Ingresos']];
      return `<div class="indicadores">${ind.map(([n, t]) => `<div class="indicador"><b>${n}</b><span>${t}</span></div>`).join('')}</div>
        <div class="dos-columnas">
        ${barras('Técnicos publicados por categoría', db.categorias.map((c) => [c.nombre, PY.publicados().filter((t) => t.cat === c.id).length]))}
        ${barras('Ingresos por fuente (Bs)', [['Membresías', db.pagos.filter((p) => p.concepto.startsWith('Membresía')).reduce((s, p) => s + p.monto, 0)],
          ['Publicidad', db.pagos.filter((p) => p.concepto.startsWith('Espacio')).reduce((s, p) => s + p.monto, 0)]])}</div>
        <p class="suave">Cifras de ejemplo para la demostración.</p>`;
    },
    verificaciones() {
      const lista = PY.db.tecnicos.filter((t) => t.estado === 'pendiente');
      if (!lista.length) return PY.vacio('No hay perfiles por revisar', 'Las nuevas solicitudes de técnicos aparecerán aquí.');
      return `<ul class="solicitudes">${lista.map((t) => `<li>${PY.avatar(t.nombre)}<div><b>${e(t.nombre)}</b>
        <p>${e(t.oficio)} en ${e(t.zona)}. Celular ${e(t.telefono)}.</p><p class="suave">${e(t.descripcion)}</p>
        <a href="#/tecnico/${e(t.id)}">Revisar perfil completo</a></div>
        <div class="fila">${boton('verificar', t.id, 'Aprobar', 'publicado')}${boton('verificar', t.id, 'Rechazar', 'rechazado', 'claro')}</div></li>`).join('')}</ul>`;
    },
    resenas() {
      const lista = PY.db.resenas.filter((r) => r.estado === 'denunciada');
      if (!lista.length) return PY.vacio('No hay comentarios denunciados', 'Cuando alguien denuncie un comentario, lo revisarás aquí.');
      return `<ul class="solicitudes">${lista.map((r) => `<li>${PY.avatar(r.autor)}<div><b>${e(r.autor)}</b> sobre ${e(PY.tecnico(r.tecnicoId).nombre)}
        <p>“${e(r.texto)}”</p><p class="suave">Motivo: ${e(r.motivo)}</p></div>
        <div class="fila">${boton('moderar', r.id, 'Ocultar', 'oculta')}${boton('moderar', r.id, 'Mantener', 'visible', 'claro')}</div></li>`).join('')}</ul>`;
    },
    categorias() {
      return `<table><thead><tr><th>Categoría</th><th class="num">Técnicos</th><th></th></tr></thead><tbody>${PY.db.categorias.map((c) => {
        const n = PY.db.tecnicos.filter((t) => t.cat === c.id).length;
        return `<tr><td>${PY.icono(c.icono)} ${e(c.nombre)}</td><td class="num">${n}</td><td class="num">${n ? '<span class="suave">En uso</span>' : boton('borrar-categoria', c.id, 'Eliminar', '', 'claro')}</td></tr>`;
      }).join('')}</tbody></table>
      <form class="formulario en-linea" data-form="categoria"><label>Nueva categoría<input name="nombre" required maxlength="40"></label><button class="boton">Agregar categoría</button></form>`;
    },
    anuncios() {
      const ESTADO = { activo: 'Activo', pendiente: 'Por revisar', pausado: 'Pausado' };
      return `<ul class="solicitudes">${PY.db.anuncios.map((a) => `<li>${PY.avatar(a.negocio)}<div><b>${e(a.titulo)}</b><p>${e(a.texto)}</p>
        <p class="suave">${e(a.negocio)} <span class="etiqueta ${a.estado}">${ESTADO[a.estado]}</span></p></div>
        <div class="fila">${a.estado === 'activo' ? boton('anuncio', a.id, 'Pausar', 'pausado', 'claro') : boton('anuncio', a.id, 'Publicar', 'activo')}</div></li>`).join('')}</ul>`;
    },
    pagos() {
      return `<div class="desborde"><table><thead><tr><th>Fecha</th><th>Quién pagó</th><th>Concepto</th><th class="num">Monto</th></tr></thead><tbody>${PY.db.pagos.map((p) =>
        `<tr><td>${PY.fecha(p.fecha)}</td><td>${e(p.quien)}</td><td>${e(p.concepto)}</td><td class="num">${PY.bs(p.monto)}</td></tr>`).join('')}</tbody></table></div>`;
    },
  };

  PY.vistas.admin = (sec) => {
    if (PY.rol() !== 'admin') return PY.requiere('admin', 'Panel de administración', 'Solo el administrador puede ver esta sección.');
    const actual = secciones[sec] ? sec : 'resumen';
    const cuenta = {
      verificaciones: PY.db.tecnicos.filter((t) => t.estado === 'pendiente').length,
      resenas: PY.db.resenas.filter((r) => r.estado === 'denunciada').length,
      anuncios: PY.db.anuncios.filter((a) => a.estado === 'pendiente').length,
    };
    const nombres = { resumen: 'Resumen', verificaciones: 'Verificaciones', resenas: 'Comentarios', categorias: 'Categorías', anuncios: 'Anuncios', pagos: 'Pagos' };
    return `<section class="contenedor"><h1>Administración</h1>
      <nav class="pestanas" aria-label="Secciones de administración">${Object.entries(nombres).map(([k, n]) =>
        `<a href="#/admin/${k}" ${k === actual ? 'aria-current="page"' : ''}>${n}${cuenta[k] ? ` <span class="contador">${cuenta[k]}</span>` : ''}</a>`).join('')}</nav>
      ${secciones[actual]()}</section>`;
  };
})();
