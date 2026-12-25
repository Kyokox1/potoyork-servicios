// Piezas de interfaz que se reutilizan en varias pantallas.
(function () {
  const I = (n) => PY.icono(n);

  // Todo texto escrito por el usuario pasa por aquí antes de mostrarse.
  PY.esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => (
    { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const e = PY.esc;

  PY.fecha = (iso) => new Date(iso + 'T12:00:00').toLocaleDateString('es-BO', { day: 'numeric', month: 'short', year: 'numeric' });
  PY.bs = (n) => 'Bs ' + n;
  PY.plural = (n, uno, varios) => `${n} ${n === 1 ? uno : varios}`;

  PY.estrellas = (valor) => {
    const llenas = Math.round(valor);
    return `<span class="estrellas" role="img" aria-label="${valor.toFixed(1)} de 5 estrellas">${[1, 2, 3, 4, 5]
      .map((i) => `<span class="${i <= llenas ? 'on' : ''}">${I('estrella')}</span>`).join('')}</span>`;
  };

  PY.nota = (id) => {
    const n = PY.resenasDe(id).length;
    if (!n) return '<span class="nota suave">Sin calificaciones todavía</span>';
    return `<span class="nota">${PY.estrellas(PY.promedio(id))} <b>${PY.promedio(id).toFixed(1)}</b> <span class="suave">(${n})</span></span>`;
  };

  PY.avatar = (nombre, clase = '') => {
    const ini = nombre.split(' ').slice(0, 2).map((p) => p[0] || '').join('').toUpperCase();
    const tono = [...nombre].reduce((s, c) => s + c.charCodeAt(0), 0) % 4;
    return `<span class="avatar tono${tono} ${clase}" aria-hidden="true">${e(ini)}</span>`;
  };

  PY.insignias = (t) => [
    PY.verificado(t) ? `<span class="insignia verificado">${I('verificado')} Técnico verificado</span>` : '',
    t.plan === 'destacado' ? '<span class="insignia destacado">Destacado</span>' : '',
  ].join('');

  PY.disponibilidad = (t) => t.disponible
    ? '<span class="estado si">Disponible hoy</span>'
    : '<span class="estado no">Sin cupo hoy</span>';

  PY.botonFavorito = (t) => {
    const si = PY.favoritos().includes(t.id);
    return `<button class="favorito ${si ? 'on' : ''}" data-accion="favorito" data-id="${e(t.id)}" aria-pressed="${si}"
      aria-label="${si ? 'Quitar de favoritos' : 'Guardar en favoritos'}: ${e(t.nombre)}">${I('corazon')}</button>`;
  };

  PY.tarjeta = (t) => {
    const desde = t.precios.length ? Math.min(...t.precios.map((p) => p.desde)) : null;
    return `<article class="tarjeta ${t.plan === 'destacado' ? 'es-destacado' : ''}">
      <div class="tarjeta-cabeza">${PY.avatar(t.nombre)}
        <div><h3><a href="#/tecnico/${e(t.id)}">${e(t.nombre)}</a></h3><p class="suave">${e(t.oficio)}</p></div>
        ${PY.botonFavorito(t)}</div>
      <div class="fila">${PY.insignias(t)}</div>
      <p>${PY.nota(t.id)}</p>
      <p class="dato">${I('pin')} ${e(t.zona)} <span class="suave">${PY.plural(t.experiencia, 'año', 'años')} de experiencia</span></p>
      <div class="tarjeta-pie">${PY.disponibilidad(t)}${desde != null ? `<span>Desde <b>${PY.bs(desde)}</b></span>` : ''}</div>
    </article>`;
  };

  // Ilustración que representa una foto de trabajo cuando no hay imagen real.
  PY.foto = (t, f, i) => {
    if (f.src && f.src.startsWith('data:image/')) {
      return `<figure><img src="${e(f.src)}" alt="${e(f.titulo)}"><figcaption>${e(f.titulo)}</figcaption></figure>`;
    }
    return `<figure><div class="foto-ejemplo v${i % 3}">${I(PY.categoria(t.cat).icono)}<small>Imagen de ejemplo</small></div>
      <figcaption>${e(f.titulo)}</figcaption></figure>`;
  };

  // Mapa referencial de zonas (elemento central de la marca: la ubicación).
  PY.mapa = (lista, zonaActiva = '') => {
    const usados = {};
    const pines = lista.map((t) => {
      const z = PY.db.zonas.find((x) => x.nombre === t.zona);
      if (!z) return '';
      const n = (usados[z.nombre] = (usados[z.nombre] || 0) + 1) - 1;
      const dx = [0, -24, 24, -12, 12, -36, 36][n % 7];
      const dy = (n > 2 ? -22 : 0) - 6;
      return `<g class="pin ${t.plan === 'destacado' ? 'destacado' : ''}" transform="translate(${z.x + dx} ${z.y + dy})"
        tabindex="0" role="button" data-accion="pin" data-id="${e(t.id)}" aria-label="${e(t.nombre)}, ${e(t.oficio)}, ${e(t.zona)}">
        <path d="M0 0C-4-8-12-13-12-21a12 12 0 1 1 24 0C12-13 4-8 0 0Z"/><circle cy="-21" r="4.5"/></g>`;
    }).join('');
    const zonas = PY.db.zonas.map((z) => `<g class="zona ${z.nombre === zonaActiva ? 'activa' : ''}" tabindex="0" role="button"
        data-accion="zona" data-zona="${e(z.nombre)}" aria-label="Ver técnicos en ${e(z.nombre)}">
        <ellipse cx="${z.x}" cy="${z.y}" rx="58" ry="31"/><text x="${z.x}" y="${z.y + 19}">${e(z.nombre)}</text></g>`).join('');
    return `<div class="mapa">
      <svg viewBox="0 0 580 430" role="group" aria-label="Mapa referencial de zonas de Potosí">
        <g class="calles"><path d="M20 140C150 150 230 200 300 205S470 170 570 150"/><path d="M270 20C300 110 290 180 320 260S330 320 330 330"/>
          <path d="M50 270C150 230 190 170 205 125S300 60 480 55"/></g>
        <g class="cerro"><path d="M0 430V385l95-18 62-30 58 18 72-75 24 14 18-9 76 76 47-17 58 32 70 8v57Z"/>
          <path class="nieve" d="M268 300l19-20 24 14 18-9 25 25-27-8-15 17-13-21Z"/><text x="318" y="396">Cerro Rico</text><text class="mapa-nota" x="318" y="418">Mapa referencial, no está a escala</text></g>
        ${zonas}${pines}
      </svg>
      <div class="mapa-ficha" aria-live="polite"><span class="suave">Toca un pin para ver al técnico o una zona para filtrar.</span></div>
    </div>`;
  };

  PY.anuncio = (n = 0) => {
    const activos = PY.db.anuncios.filter((a) => a.estado === 'activo');
    if (!activos.length) return '';
    const a = activos[n % activos.length];
    return `<aside class="anuncio" aria-label="Publicidad">
      <span class="anuncio-marca">${I('megafono')} Publicidad</span>
      <div><b>${e(a.titulo)}</b><p>${e(a.texto)} <span class="suave">${e(a.negocio)}</span></p></div>
      <a class="boton claro" href="#/anunciar">Anuncia aquí</a></aside>`;
  };

  PY.vacio = (titulo, texto, boton = '') => `<div class="vacio"><img src="assets/logo/isotipo.png" alt="">
    <h3>${titulo}</h3><p>${texto}</p>${boton}</div>`;

  PY.requiere = (rol, titulo, texto) => `<section class="contenedor angosto">${PY.vacio(titulo, texto,
    `<button class="boton" data-accion="demo" data-rol="${rol}">Entrar con la cuenta de ejemplo</button>
     <a class="boton claro" href="#/ingresar">Otras opciones</a>`)}</section>`;

  PY.opciones = (lista, actual, vacia) => (vacia != null ? `<option value="">${vacia}</option>` : '') + lista.map((o) => {
    const [v, txt] = Array.isArray(o) ? o : [o, o];
    return `<option value="${e(v)}" ${String(v) === String(actual) ? 'selected' : ''}>${e(txt)}</option>`;
  }).join('');

  // --- Ventana emergente y avisos ---
  PY.modal = (titulo, cuerpo) => {
    const d = document.getElementById('modal');
    d.innerHTML = `<div class="modal-cabeza"><h2 id="modal-titulo">${titulo}</h2>
      <button class="icono-boton" data-accion="cerrar" aria-label="Cerrar">${I('cerrar')}</button></div>${cuerpo}`;
    if (!d.open) d.showModal();
  };
  PY.cerrarModal = () => { const d = document.getElementById('modal'); if (d.open) d.close(); };

  let reloj;
  PY.aviso = (texto) => {
    const a = document.getElementById('aviso');
    a.textContent = texto;
    a.classList.add('ver');
    clearTimeout(reloj);
    reloj = setTimeout(() => a.classList.remove('ver'), 3800);
  };

  // QR decorativo: NO es un código de pago real.
  PY.qr = () => {
    let celdas = '', s = 7;
    for (let y = 0; y < 21; y++) for (let x = 0; x < 21; x++) {
      s = (s * 73 + 41) % 1009;
      const esquina = (x < 8 && y < 8) || (x > 12 && y < 8) || (x < 8 && y > 12);
      if (!esquina && s % 2) celdas += `<rect x="${x}" y="${y}" width="1" height="1"/>`;
    }
    const marca = (x, y) => `<path d="M${x} ${y}h7v7h-7zM${x + 1} ${y + 1}v5h5v-5zM${x + 2} ${y + 2}h3v3h-3z" fill-rule="evenodd"/>`;
    return `<svg class="qr" viewBox="-1 -1 23 23" role="img" aria-label="Código QR de demostración, no válido para pagos">${celdas}
      ${marca(0, 0)}${marca(14, 0)}${marca(0, 14)}<rect x="3" y="8.5" width="15" height="4" fill="#FFB300"/>
      <text x="10.5" y="11.5" text-anchor="middle">DEMO</text></svg>`;
  };

  PY.pagoQR = (concepto, monto, accion, extra = '') => PY.modal('Pago con QR (simulado)', `
    <p>${e(concepto)}: <b>${PY.bs(monto)}</b></p>${PY.qr()}
    <p class="suave centro">Es una imagen de muestra. No realiza ningún cobro.</p>
    <button class="boton ancho" data-accion="${accion}" ${extra}>Simular pago confirmado</button>`);

  // Reduce una foto elegida por el usuario antes de guardarla en el navegador.
  PY.leerFoto = (archivo) => new Promise((ok, mal) => {
    const url = URL.createObjectURL(archivo);
    const img = new Image();
    img.onload = () => {
      const k = Math.min(1, 560 / Math.max(img.width, img.height));
      const c = document.createElement('canvas');
      c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
      const g = c.getContext('2d');
      g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); // fondo para imágenes transparentes
      g.drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url);
      ok({ titulo: archivo.name.replace(/\.[^.]+$/, '').slice(0, 40), src: c.toDataURL('image/jpeg', 0.72) });
    };
    img.onerror = () => { URL.revokeObjectURL(url); mal(new Error('No es una imagen')); };
    img.src = url;
  });
})();
