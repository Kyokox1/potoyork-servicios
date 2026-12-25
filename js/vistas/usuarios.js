// Pantallas del cliente y del técnico: ingreso, mi cuenta, registro de perfil y panel.
(function () {
  const I = (n) => PY.icono(n);
  const e = (s) => PY.esc(s);
  const CANAL = { whatsapp: 'WhatsApp', llamada: 'Llamada', mensaje: 'Mensaje' };
  const ESTADO = { nueva: 'Enviada', aceptada: 'Aceptada', rechazada: 'No aceptada', completada: 'Realizado' };

  PY.vistas.ingresar = () => `<section class="contenedor angosto">
    <img class="logo-grande" src="assets/logo/imagotipo.png" alt="Potoyork Servicios">
    <h1>Ingresar o registrarse</h1>
    <h2>Cuentas de ejemplo</h2>
    <div class="cuentas">
      <button data-accion="demo" data-rol="cliente">${PY.avatar('María Quispe')}<span><b>María</b><small>Cliente que busca servicios</small></span></button>
      <button data-accion="demo" data-rol="tecnico">${PY.avatar('Carlos Mamani')}<span><b>Carlos</b><small>Técnico en computadoras</small></span></button>
      <button data-accion="demo" data-rol="admin">${PY.avatar('Administrador')}<span><b>Administrador</b><small>Gestiona la plataforma</small></span></button>
    </div>
    <h2>Crear una cuenta de cliente</h2>
    <form class="formulario" data-form="ingreso">
      <label>Nombre<input name="nombre" required maxlength="40" autocomplete="off"></label>
      <label>Correo o número de celular<input name="contacto" required maxlength="60" autocomplete="off"></label>
      <label>Código de verificación<input name="codigo" required inputmode="numeric" pattern="1234" title="En el prototipo el código es 1234" autocomplete="off">
        <small class="suave">En el prototipo no se envía nada: escribe 1234.</small></label>
      <button class="boton">Crear cuenta</button>
      <button type="button" class="boton claro" data-accion="social">Continuar con una cuenta social (simulado)</button>
    </form>
    <p>¿Ofreces un servicio? <a href="#/ofrecer">Crea tu perfil de técnico</a></p></section>`;

  PY.vistas['mi-cuenta'] = () => {
    if (PY.rol() !== 'cliente') return PY.requiere('cliente', 'Ingresa como cliente', 'Aquí se guardan tus favoritos y tu historial de contactos.');
    const mias = PY.db.solicitudes.filter((s) => s.clienteId === PY.db.sesion.id);
    const favs = PY.favoritos().map(PY.tecnico).filter(Boolean);
    return `<section class="contenedor"><h1>Hola, ${e(PY.db.sesion.nombre.split(' ')[0])}</h1>
      <h2>Mis contactos</h2>
      ${mias.length ? `<ul class="solicitudes">${mias.map((s) => {
        const t = PY.tecnico(s.tecnicoId);
        let accion = '';
        if (s.estado === 'nueva' || s.estado === 'aceptada') accion = `<button class="boton claro" data-accion="solicitud" data-id="${e(s.id)}" data-v="completada">El trabajo se realizó</button>`;
        if (s.estado === 'completada') accion = s.calificada ? '<span class="suave">Ya calificaste</span>' : `<button class="boton" data-accion="calificar" data-id="${e(s.id)}">Calificar</button>`;
        return `<li>${PY.avatar(t.nombre)}<div><a href="#/tecnico/${e(t.id)}"><b>${e(t.nombre)}</b></a>
          <p>${e(s.texto)}</p><p class="suave">${CANAL[s.canal]}, ${PY.fecha(s.fecha)} <span class="etiqueta ${s.estado}">${ESTADO[s.estado]}</span></p></div>${accion}</li>`;
      }).join('')}</ul>` : PY.vacio('Todavía no contactaste a nadie', 'Busca un técnico y escríbele desde su perfil.', '<a class="boton" href="#/buscar">Buscar técnicos</a>')}
      <h2>Mis favoritos</h2>
      ${favs.length ? `<div class="tarjetas">${favs.map(PY.tarjeta).join('')}</div>` : '<p class="suave">Toca el corazón de un perfil para guardarlo aquí.</p>'}
    </section>`;
  };

  // --- Registro de técnico en tres pasos ---
  PY.vistas.ofrecer = () => `<section class="contenedor angosto">
    <h1>Crea tu perfil de técnico</h1>
    <p class="entrada">Es gratis. Lo publicamos después de revisarlo.</p>
    <p><button class="enlace" data-accion="ejemplo">Rellenar con datos de ejemplo</button></p>
    <ol class="progreso"><li class="actual">Tus datos</li><li>Zona y horario</li><li>Fotos</li></ol>
    <form class="formulario" data-form="registro" novalidate>
      <fieldset data-paso="0"><legend class="oculto">Tus datos</legend>
        <label>Nombre completo<input name="nombre" required maxlength="40"></label>
        <label>Celular<input name="telefono" required inputmode="tel" maxlength="20"></label>
        <label>Categoría<select name="cat" required>${PY.opciones(PY.db.categorias.map((c) => [c.id, c.nombre]), '', 'Elige una')}</select></label>
        <label>Oficio o profesión<input name="oficio" required maxlength="50" placeholder="Ej.: Electricista domiciliario"></label>
        <label>Especialidades, separadas por comas<input name="especialidades" required maxlength="120"></label>
        <label>Años de experiencia<input name="experiencia" type="number" min="0" max="60" required></label>
        <label>Describe tu trabajo<textarea name="descripcion" rows="3" required maxlength="240"></textarea></label>
      </fieldset>
      <fieldset data-paso="1" hidden><legend class="oculto">Zona y horario</legend>
        <label>Zona principal<select name="zona" required>${PY.opciones(PY.db.zonas.map((z) => z.nombre), '', 'Elige una')}</select></label>
        <div><span>También atiendes en</span><div class="casillas">${PY.db.zonas.map((z) => `<label class="casilla"><input type="checkbox" name="cobertura" value="${e(z.nombre)}"> ${e(z.nombre)}</label>`).join('')}</div></div>
        <label>Horario de atención<input name="horario" required maxlength="60" placeholder="Lunes a sábado, 9:00 a 18:00"></label>
        <label>Servicio más frecuente<input name="servicio" required maxlength="50"></label>
        <label>Precio desde (Bs)<input name="desde" type="number" min="1" max="100000" required></label>
      </fieldset>
      <fieldset data-paso="2" hidden><legend class="oculto">Fotos</legend>
        <label class="subir">${I('imagen')} Elegir fotos de tus trabajos (hasta ${PY.limiteFotos})
          <input type="file" accept="image/*" multiple data-cambio="fotos-registro"></label>
        <div class="galeria" id="previas"></div>
        <label class="casilla"><input type="checkbox" required name="acepto"> Confirmo que mis datos son verdaderos.</label>
      </fieldset>
      <div class="fila separada"><button type="button" class="boton claro" data-accion="paso" data-v="-1" hidden>Atrás</button>
        <span></span><button class="boton" data-siguiente>Siguiente</button></div>
    </form></section>`;

  // --- Panel del técnico ---
  PY.vistas.panel = () => {
    const t = PY.rol() === 'tecnico' && PY.tecnico(PY.db.sesion.id);
    if (!t) return PY.requiere('tecnico', 'Panel para técnicos', 'Ingresa con una cuenta de técnico o crea tu perfil gratis.');
    const sol = PY.db.solicitudes.filter((s) => s.tecnicoId === t.id);
    const pro = t.plan === 'destacado';
    const aviso = {
      pendiente: '<p class="alerta">Tu perfil está en revisión. Cambia la vista a “Administrador” para aprobarlo.</p>',
      rechazado: '<p class="alerta">Tu perfil no fue aprobado. Corrige tus datos y guarda para enviarlo otra vez.</p>',
    }[t.estado] || '';
    const dato = (n, txt) => `<div class="indicador ${pro ? '' : 'bloqueado'}"><b>${pro ? n : I('candado')}</b><span>${txt}</span></div>`;
    const res = PY.resenasDe(t.id);
    return `<section class="contenedor">
      <div class="titulo-fila"><div><h1>Mi panel</h1><p>${e(t.nombre)}, ${e(t.oficio)}</p></div>
        <div class="fila"><label class="interruptor"><input type="checkbox" data-cambio="disponible" ${t.disponible ? 'checked' : ''}><span></span> Disponible hoy</label>
        <a class="boton claro" href="#/tecnico/${e(t.id)}">${I('ojo')} Ver mi perfil</a></div></div>
      ${aviso}
      <div class="panel">
        <div>
          <h2>Solicitudes recibidas</h2>
          ${sol.length ? `<ul class="solicitudes">${sol.map((s) => {
            const b = (v, txt, c = '') => `<button class="boton ${c}" data-accion="solicitud" data-id="${e(s.id)}" data-v="${v}">${txt}</button>`;
            const acciones = s.estado === 'nueva' ? b('aceptada', 'Aceptar') + b('rechazada', 'No puedo', 'claro') : s.estado === 'aceptada' ? b('completada', 'Marcar como realizado', 'claro') : '';
            return `<li>${PY.avatar(s.cliente)}<div><b>${e(s.cliente)}</b><p>${e(s.texto)}</p><p class="suave">${CANAL[s.canal]}, ${PY.fecha(s.fecha)} <span class="etiqueta ${s.estado}">${s.estado === 'nueva' ? 'Nueva' : ESTADO[s.estado]}</span></p></div><div class="fila">${acciones}</div></li>`;
          }).join('')}</ul>` : '<p class="suave">Cuando un cliente te contacte, aparecerá aquí.</p>'}

          <div class="titulo-fila"><h2>Mi galería</h2><span class="suave">${pro ? PY.plural(t.fotos.length, 'foto', 'fotos') + ', sin límite' : `${t.fotos.length} de ${PY.limiteFotos} fotos`}</span></div>
          <div class="galeria">${t.fotos.map((f, i) => `<div>${PY.foto(t, f, i)}<button class="enlace" data-accion="quitar-foto" data-i="${i}">${I('basura')} Quitar</button></div>`).join('')}
            ${pro || t.fotos.length < PY.limiteFotos
              ? `<label class="subir">${I('imagen')} Agregar foto<input type="file" accept="image/*" data-cambio="foto-panel"></label>`
              : `<a class="subir" href="#/planes">${I('candado')} Fotos ilimitadas con el plan Destacado</a>`}</div>

          <h2>Calificaciones recibidas</h2><p>${PY.nota(t.id)}</p>
          <ul class="resenas">${res.map((r) => `<li><b>${e(r.autor)}</b> ${PY.estrellas(r.estrellas)}<p>${e(r.texto)}</p></li>`).join('')}</ul>
        </div>
        <aside>
          <div class="caja"><h2>Mi plan: ${pro ? 'Destacado' : 'Básico'}</h2>
            ${pro ? '<p>Apareces primero y tu galería no tiene límite.</p>' : `<p>Aparece primero en tu categoría y obtén la insignia de verificado.</p><button class="boton ancho" data-accion="contratar">Contratar Destacado</button>`}</div>
          <div class="caja"><h2>Estadísticas</h2><div class="indicadores dos">${dato(t.vistas, 'Visitas al perfil')}${dato(sol.length, 'Contactos')}</div>
            ${pro ? '' : '<p class="suave">Disponibles con el plan Destacado.</p>'}</div>
          <div class="caja"><h2>Editar perfil</h2><form class="formulario" data-form="editar">
            <label>Descripción<textarea name="descripcion" rows="3" required maxlength="240">${e(t.descripcion)}</textarea></label>
            <label>Horario<input name="horario" required maxlength="60" value="${e(t.horario)}"></label>
            <label>Celular<input name="telefono" required maxlength="20" value="${e(t.telefono)}"></label>
            <label>Zona principal<select name="zona">${PY.opciones(PY.db.zonas.map((z) => z.nombre), t.zona)}</select></label>
            <button class="boton azul">Guardar cambios</button></form></div>
          <div class="caja"><h2>Oportunidades de trabajo</h2><p class="suave">Postular con créditos a trabajos de empresas e instituciones llegará en una fase posterior.</p></div>
        </aside>
      </div></section>`;
  };
})();
