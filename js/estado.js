// "Base de datos" simulada: vive en memoria y se guarda en el navegador
// (localStorage) para que los cambios no se pierdan al recargar la página.
(function () {
  const CLAVE = 'potoyork-demo-v1';
  const copia = (o) => JSON.parse(JSON.stringify(o));

  function cargar() {
    try {
      const g = JSON.parse(localStorage.getItem(CLAVE));
      if (g && g.version === PY.semilla.version) return g;
    } catch (e) { /* sin almacenamiento: se usa la semilla */ }
    return copia(PY.semilla);
  }

  PY.db = cargar();

  PY.guardar = () => {
    try { localStorage.setItem(CLAVE, JSON.stringify(PY.db)); return true; }
    catch (e) { return false; }
  };

  PY.reiniciar = () => {
    try { localStorage.removeItem(CLAVE); } catch (e) { /* nada */ }
    PY.db = copia(PY.semilla);
  };

  PY.hoy = () => {
    const d = new Date();
    return [d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate()).padStart(2, '0')].join('-');
  };
  PY.nuevoId = (p) => p + Date.now().toString(36) + Math.floor(Math.random() * 1000);

  // --- Consultas ---
  PY.tecnico = (id) => PY.db.tecnicos.find((t) => t.id === id);
  PY.categoria = (id) => PY.db.categorias.find((c) => c.id === id) || { id, nombre: 'Otros', icono: 'herramienta', claves: '' };
  PY.publicados = () => PY.db.tecnicos.filter((t) => t.estado === 'publicado');
  PY.verificado = (t) => t.estado === 'publicado' && t.plan === 'destacado';
  PY.resenasDe = (id) => PY.db.resenas.filter((r) => r.tecnicoId === id && r.estado !== 'oculta')
    .sort((a, b) => b.fecha.localeCompare(a.fecha));
  PY.promedio = (id) => {
    const r = PY.resenasDe(id);
    return r.length ? r.reduce((s, x) => s + x.estrellas, 0) / r.length : 0;
  };

  const limpiar = (s) => String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  const VACIAS = ['de', 'del', 'en', 'un', 'una', 'el', 'la', 'mi', 'para', 'por', 'necesito', 'busco', 'con', 'y', 'potosi'];

  PY.buscar = (f) => {
    const palabras = limpiar(f.q || '').split(/\s+/).filter((p) => p && !VACIAS.includes(p));
    const lista = PY.publicados().filter((t) => {
      const c = PY.categoria(t.cat);
      const texto = limpiar([t.nombre, t.oficio, t.descripcion, t.especialidades.join(' '), c.nombre, c.claves].join(' '));
      return palabras.every((p) => texto.includes(p))
        && (!f.cat || t.cat === f.cat)
        && (!f.zona || t.zona === f.zona || t.cobertura.includes(f.zona))
        && (!f.min || PY.promedio(t.id) >= Number(f.min))
        && (!f.hoy || t.disponible)
        && (!f.verificados || PY.verificado(t));
    });
    const precioMin = (t) => Math.min(...t.precios.map((p) => p.desde), Infinity);
    const orden = {
      recomendados: (a, b) => (b.plan === 'destacado') - (a.plan === 'destacado') || PY.promedio(b.id) - PY.promedio(a.id),
      calificacion: (a, b) => PY.promedio(b.id) - PY.promedio(a.id) || PY.resenasDe(b.id).length - PY.resenasDe(a.id).length,
      precio: (a, b) => precioMin(a) - precioMin(b),
    };
    return lista.sort(orden[f.orden] || orden.recomendados);
  };

  // --- Sesión ---
  PY.cuentas = {
    cliente: { rol: 'cliente', id: 'maria', nombre: 'María Quispe' },
    tecnico: { rol: 'tecnico', id: 'carlos', nombre: 'Carlos Mamani' },
    admin: { rol: 'admin', id: 'admin', nombre: 'Administrador' },
  };
  PY.entrar = (sesion) => { PY.db.sesion = sesion ? copia(sesion) : null; PY.guardar(); };
  PY.rol = () => (PY.db.sesion ? PY.db.sesion.rol : 'visitante');

  // --- Acciones del cliente ---
  PY.favoritos = () => (PY.rol() === 'cliente' ? PY.db.favoritos[PY.db.sesion.id] || [] : []);
  PY.alternarFavorito = (id) => {
    const lista = PY.favoritos().slice();
    const i = lista.indexOf(id);
    if (i >= 0) lista.splice(i, 1); else lista.push(id);
    PY.db.favoritos[PY.db.sesion.id] = lista;
    PY.guardar();
    return i < 0;
  };
  PY.contactar = (tecnicoId, canal, texto) => {
    const s = PY.db.sesion;
    PY.db.solicitudes.unshift({ id: PY.nuevoId('s'), tecnicoId, clienteId: s.id, cliente: s.nombre, canal, texto, fecha: PY.hoy(), estado: 'nueva' });
    PY.db.metricas.contactos++;
    PY.guardar();
  };
  PY.porCalificar = (tecnicoId) => PY.rol() === 'cliente' && PY.db.solicitudes.find((s) =>
    s.clienteId === PY.db.sesion.id && s.tecnicoId === tecnicoId && s.estado === 'completada' && !s.calificada);
  PY.calificar = (solicitudId, estrellas, texto) => {
    const s = PY.db.solicitudes.find((x) => x.id === solicitudId);
    s.calificada = true;
    PY.db.resenas.push({ id: PY.nuevoId('r'), tecnicoId: s.tecnicoId, autor: PY.db.sesion.nombre, estrellas, texto, fecha: PY.hoy(), estado: 'visible' });
    PY.guardar();
  };

  PY.pagar = (quien, concepto, monto) => {
    PY.db.pagos.unshift({ id: PY.nuevoId('p'), quien, concepto, monto, fecha: PY.hoy() });
    PY.guardar();
  };
})();
