// Pantallas abiertas a cualquier visitante: inicio, búsqueda, perfil, planes y anunciantes.
(function () {
  const I = (n) => PY.icono(n);
  const e = (s) => PY.esc(s);
  PY.vistas = PY.vistas || {};
  const zonas = () => PY.db.zonas.map((z) => z.nombre);
  const cats = () => PY.db.categorias.map((c) => [c.id, c.nombre]);

  PY.vistas.inicio = () => {
    const destacados = PY.buscar({}).slice(0, 3);
    const pasos = {
      cliente: [['Elige un servicio', 'Escribe lo que necesitas o entra por una categoría.'], ['Filtra', 'Por zona, calificación y disponibilidad.'],
        ['Compara', 'Revisa perfiles, fotos y comentarios.'], ['Contacta', 'Escribe o llama al profesional y acuerden el trabajo.'], ['Califica', 'Cuenta cómo te fue para ayudar a otros vecinos.']],
      tecnico: [['Regístrate gratis', 'Completa tu perfil desde el celular.'], ['Muestra tu trabajo', 'Sube fotos y define tu zona y horario.'],
        ['Pasa la revisión', 'Revisamos tus datos y publicamos tu perfil.'], ['Recibe clientes', 'Atiende solicitudes y suma calificaciones.']],
    };
    const p = PY.ui.pasos;
    return `
    <section class="portada">
      <div class="contenedor portada-grid">
        <div>
          <h1>Encuentra técnicos de confianza cerca de ti, en Potosí</h1>
          <p class="entrada">Revisa sus perfiles, fotos de trabajos y calificaciones, y contacta al profesional que necesitas.</p>
          <form class="buscador" data-form="buscar" role="search">
            <label>¿Qué necesitas?<input name="q" placeholder="Ej.: fuga de agua, formateo" autocomplete="off"></label>
            <label>Zona<select name="zona">${PY.opciones(zonas(), '', 'Toda la ciudad')}</select></label>
            <button class="boton">${I('buscar')} Buscar técnicos</button>
          </form>
          <p class="atajos"><span>Lo más pedido:</span>
            <a href="#/buscar?q=plomero">Plomero</a><a href="#/buscar?q=electricista">Electricista</a><a href="#/buscar?q=cerrajero">Cerrajero</a><a href="#/buscar?q=formateo">Formateo</a></p>
        </div>
        ${PY.mapa(PY.publicados())}
      </div>
    </section>

    <section class="contenedor">
      <h2>¿Qué servicio buscas?</h2>
      <ul class="categorias">${PY.db.categorias.map((c) => {
        const n = PY.publicados().filter((t) => t.cat === c.id).length;
        return `<li><a href="#/buscar?cat=${e(c.id)}"><span class="cat-icono">${I(c.icono)}</span><span><b>${e(c.nombre)}</b><small>${PY.plural(n, 'profesional', 'profesionales')}</small></span>${I('flecha')}</a></li>`;
      }).join('')}</ul>
    </section>

    <section class="contenedor">
      <div class="titulo-fila"><h2>Profesionales destacados</h2><a href="#/buscar">Ver todos</a></div>
      <div class="tarjetas">${destacados.map(PY.tarjeta).join('')}</div>
      ${PY.anuncio(0)}
    </section>

    <section class="contenedor">
      <div class="titulo-fila"><h2>Cómo funciona</h2>
        <div class="selector" role="group" aria-label="Tipo de usuario">
          <button data-accion="pasos" data-v="cliente" aria-pressed="${p === 'cliente'}">Busco un servicio</button>
          <button data-accion="pasos" data-v="tecnico" aria-pressed="${p === 'tecnico'}">Ofrezco un servicio</button></div></div>
      <ol class="pasos">${pasos[p].map(([t, d]) => `<li><h3>${t}</h3><p>${d}</p></li>`).join('')}</ol>
    </section>

    <section class="franja">
      <div class="contenedor">
        <div><h2>¿Eres técnico o profesional?</h2>
        <p>Promociona tus servicios, muestra tu experiencia y consigue nuevos clientes en Potosí con Potoyork Servicios.</p></div>
        <div class="fila"><a class="boton" href="#/ofrecer">Crear mi perfil gratis</a><a class="boton borde-claro" href="#/planes">Ver planes</a></div>
      </div>
    </section>`;
  };

  // --- Búsqueda ---
  PY.resultados = () => {
    const f = PY.ui.filtros;
    const lista = PY.buscar(f);
    const cuerpo = !lista.length
      ? PY.vacio('No hay técnicos con esos filtros', 'Prueba con otra palabra, amplía la zona o quita algún filtro.', '<button class="boton" data-accion="limpiar">Quitar filtros</button>')
      : PY.ui.vista === 'mapa' ? PY.mapa(lista, f.zona) : `<div class="tarjetas dos">${lista.map(PY.tarjeta).join('')}</div>`;
    return `<div class="titulo-fila"><p role="status"><b>${PY.plural(lista.length, 'profesional encontrado', 'profesionales encontrados')}</b></p>
        <div class="selector" role="group" aria-label="Forma de ver los resultados">
          <button data-accion="vista" data-v="lista" aria-pressed="${PY.ui.vista === 'lista'}">${I('lista')} Lista</button>
          <button data-accion="vista" data-v="mapa" aria-pressed="${PY.ui.vista === 'mapa'}">${I('mapa')} Mapa</button></div></div>
      ${cuerpo}${PY.anuncio(1)}`;
  };

  PY.vistas.buscar = () => {
    const f = PY.ui.filtros;
    return `<section class="contenedor">
      <h1>Buscar técnicos y profesionales</h1>
      <div class="busqueda">
        <form class="filtros" data-filtros>
          <label>Palabra clave<input name="q" type="search" value="${e(f.q || '')}" placeholder="Ej.: lavadora"></label>
          <label>Categoría<select name="cat">${PY.opciones(cats(), f.cat, 'Todas')}</select></label>
          <label>Zona o barrio<select name="zona">${PY.opciones(zonas(), f.zona, 'Toda la ciudad')}</select></label>
          <label>Calificación<select name="min">${PY.opciones([['4', '4 estrellas o más'], ['4.5', '4,5 estrellas o más']], f.min, 'Cualquiera')}</select></label>
          <label>Ordenar por<select name="orden">${PY.opciones([['recomendados', 'Recomendados'], ['calificacion', 'Mejor calificados'], ['precio', 'Menor precio']], f.orden)}</select></label>
          <label class="casilla"><input type="checkbox" name="hoy" ${f.hoy ? 'checked' : ''}> Disponible hoy</label>
          <label class="casilla"><input type="checkbox" name="verificados" ${f.verificados ? 'checked' : ''}> Solo técnicos verificados</label>
          <button type="button" class="enlace" data-accion="limpiar">Quitar filtros</button>
        </form>
        <div id="resultados">${PY.resultados()}</div>
      </div></section>`;
  };

  // --- Perfil público ---
  PY.vistas.tecnico = (id) => {
    const t = PY.tecnico(id);
    const propio = PY.db.sesion && PY.db.sesion.id === id;
    if (!t || (t.estado !== 'publicado' && !propio && PY.rol() !== 'admin')) {
      return `<section class="contenedor angosto">${PY.vacio('Este perfil no está disponible', 'Puede estar en revisión o haber sido retirado.', '<a class="boton" href="#/buscar">Buscar técnicos</a>')}</section>`;
    }
    const res = PY.resenasDe(id);
    const pendiente = PY.porCalificar(id);
    return `<section class="contenedor">
      <a class="volver" href="#/buscar">${I('atras')} Volver a la búsqueda</a>
      ${t.estado !== 'publicado' ? '<p class="alerta">Vista previa: este perfil todavía no es público.</p>' : ''}
      <div class="perfil">
          <header class="perfil-cabeza">${PY.avatar(t.nombre, 'grande')}
            <div><h1>${e(t.nombre)}</h1><p>${e(t.oficio)}</p><div class="fila">${PY.insignias(t)}</div><p>${PY.nota(id)}</p></div>
            ${PY.botonFavorito(t)}</header>
        <div class="perfil-detalle">
          <h2>Sobre su trabajo</h2><p>${e(t.descripcion)}</p>
          <ul class="etiquetas">${t.especialidades.map((x) => `<li>${e(x)}</li>`).join('')}</ul>
          <dl class="ficha">
            <div><dt>Experiencia</dt><dd>${PY.plural(t.experiencia, 'año', 'años')}</dd></div>
            <div><dt>Zona de trabajo</dt><dd>${e([t.zona, ...t.cobertura].join(', '))}</dd></div>
            <div><dt>Horario</dt><dd>${e(t.horario)}</dd></div></dl>
          <h2>Precios referenciales</h2>
          <table><tbody>${t.precios.map((p) => `<tr><td>${e(p.servicio)}</td><td class="num">desde ${PY.bs(p.desde)}</td></tr>`).join('')}</tbody></table>
          <p class="suave">El precio final se acuerda con el profesional.</p>
          <h2>Trabajos realizados</h2>
          ${t.fotos.length ? `<div class="galeria">${t.fotos.map((f, i) => PY.foto(t, f, i)).join('')}</div>` : '<p class="suave">Todavía no subió fotos.</p>'}
          <h2>Comentarios de clientes</h2>
          ${pendiente ? `<p class="alerta">¿Cómo te fue con este trabajo? <button class="boton" data-accion="calificar" data-id="${e(pendiente.id)}">Calificar</button></p>`
            : '<p class="suave">Para calificar, contacta al profesional y marca el trabajo como realizado en “Mi cuenta”.</p>'}
          ${res.length ? `<ul class="resenas">${res.map((r) => `<li>
              <div class="fila separada"><b>${e(r.autor)}</b><span class="suave">${PY.fecha(r.fecha)}</span></div>
              ${PY.estrellas(r.estrellas)}<p>${e(r.texto)}</p>
              ${r.estado === 'denunciada' ? '<span class="suave">Denunciado, en revisión</span>' : `<button class="enlace" data-accion="denunciar" data-id="${e(r.id)}">${I('bandera')} Denunciar</button>`}
            </li>`).join('')}</ul>` : '<p class="suave">Aún no tiene comentarios.</p>'}
        </div>
        <aside class="contacto">
          ${PY.disponibilidad(t)}
          <h2>Contactar</h2>
          <button class="boton ancho" data-accion="contactar" data-canal="whatsapp" data-id="${e(id)}">${I('chat')} Escribir por WhatsApp</button>
          <button class="boton azul ancho" data-accion="contactar" data-canal="llamada" data-id="${e(id)}">${I('telefono')} Llamar</button>
          <button class="boton claro ancho" data-accion="contactar" data-canal="mensaje" data-id="${e(id)}">${I('mensaje')} Enviar mensaje</button>
          <p class="suave">En este prototipo el contacto es simulado.</p>
        </aside>
      </div></section>`;
  };

  PY.vistas.planes = () => {
    const t = PY.rol() === 'tecnico' && PY.tecnico(PY.db.sesion.id);
    const lista = (a) => `<ul class="lista-check">${a.map((x) => `<li>${I('check')} ${x}</li>`).join('')}</ul>`;
    return `<section class="contenedor angosto-m">
      <h1>Planes para técnicos y profesionales</h1>
      <p class="entrada">Empieza gratis. Paga solo si quieres más visibilidad; no cobramos por cada trabajo.</p>
      <div class="planes">
        <article class="plan"><h2>Básico</h2><p class="precio">Gratis</p>
          ${lista(['Perfil público con tus datos', 'Recepción de contactos', `Hasta ${PY.limiteFotos} fotos de trabajos`, 'Calificaciones y comentarios'])}
          ${t ? `<a class="boton claro ancho" href="#/panel">${t.plan === 'basico' ? 'Es tu plan actual' : 'Ir a mi panel'}</a>` : '<a class="boton claro ancho" href="#/ofrecer">Crear mi perfil</a>'}</article>
        <article class="plan principal"><h2>Destacado</h2><p class="precio">${PY.bs(PY.precios.mensual)} <small>al mes</small></p><p>o ${PY.bs(PY.precios.trimestral)} cada tres meses</p>
          ${lista(['Apareces primero en tu categoría', 'Insignia de “Técnico verificado”', 'Fotos ilimitadas', 'Estadísticas de visitas y contactos'])}
          ${t && t.plan === 'destacado' ? '<a class="boton ancho" href="#/panel">Ya tienes este plan</a>' : '<button class="boton ancho" data-accion="contratar">Contratar Destacado</button>'}</article>
      </div>
      <p class="suave">Montos referenciales para la demostración. El pago previsto es por QR (Simple).</p></section>`;
  };

  PY.vistas.anunciar = () => `<section class="contenedor angosto">
    <h1>Anuncia tu negocio</h1>
    <p class="entrada">Para ferreterías, tiendas de computación, repuestos y casas de materiales de Potosí.</p>
    <form class="formulario" data-form="anuncio">
      <label>Nombre del negocio<input name="negocio" required maxlength="50"></label>
      <label>Título del anuncio<input name="titulo" required maxlength="60"></label>
      <label>Texto del anuncio<textarea name="texto" rows="3" required maxlength="140"></textarea></label>
      <p>Espacio publicitario mensual: <b>${PY.bs(PY.precios.anuncio)}</b> <span class="suave">(monto de ejemplo)</span></p>
      <button class="boton">Continuar al pago</button>
    </form></section>`;
})();
