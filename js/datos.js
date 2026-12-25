// Datos de ejemplo del prototipo. Todas las personas, teléfonos, precios,
// reseñas y negocios son FICTICIOS. En la versión final vendrán del servidor.
window.PY = window.PY || {};

(function () {
  // Posiciones (x, y) dentro del mapa referencial. No es un mapa a escala.
  const zonas = [
    { nombre: 'Centro Histórico', x: 300, y: 205 },
    { nombre: 'San Benito', x: 205, y: 125 },
    { nombre: 'San Roque', x: 195, y: 245 },
    { nombre: 'Ciudad Satélite', x: 465, y: 115 },
    { nombre: 'Las Delicias', x: 105, y: 175 },
    { nombre: 'San Gerardo', x: 440, y: 225 },
    { nombre: 'Villa Copacabana', x: 345, y: 75 },
    { nombre: 'Cantumarca', x: 105, y: 80 },
  ];

  const categorias = [
    { id: 'electricidad', nombre: 'Electricidad', icono: 'rayo', claves: 'electricista luz foco enchufe corto cableado instalacion ducha electrica' },
    { id: 'plomeria', nombre: 'Plomería', icono: 'gota', claves: 'plomero fontanero fuga agua cañeria grifo inodoro desague calefon' },
    { id: 'cerrajeria', nombre: 'Cerrajería', icono: 'llave', claves: 'cerrajero chapa puerta candado llaves copia' },
    { id: 'computacion', nombre: 'Computadoras y celulares', icono: 'laptop', claves: 'tecnico computadora laptop pc celular formateo pantalla programas virus redes' },
    { id: 'mecanica', nombre: 'Mecánica', icono: 'auto', claves: 'mecanico auto vehiculo motor frenos aceite bateria minibus' },
    { id: 'construccion', nombre: 'Construcción', icono: 'casco', claves: 'albañil maestro obra pared techo ceramica revoque refaccion' },
    { id: 'diseno', nombre: 'Diseño gráfico', icono: 'pincel', claves: 'diseñador logo afiche volante banner redes sociales' },
    { id: 'fotografia', nombre: 'Fotografía', icono: 'camara', claves: 'fotografo foto video evento boda graduacion producto' },
    { id: 'mantenimiento', nombre: 'Mantenimiento', icono: 'herramienta', claves: 'lavadora refrigerador linea blanca pintura limpieza jardin estufa' },
  ];

  // [id, nombre, oficio, categoría, zona, otras zonas, años, plan, disponible, especialidades, precios, descripción]
  const base = [
    ['carlos', 'Carlos Mamani', 'Técnico en computadoras y celulares', 'computacion', 'San Roque', ['Centro Histórico', 'Las Delicias'], 6, 'basico', true,
      ['Formateo', 'Instalación de programas', 'Mantenimiento de equipos'], [['Diagnóstico', 30], ['Formateo con programas', 80], ['Limpieza de laptop', 70]],
      'Reparo computadoras y celulares. Explico la falla antes de empezar y respeto el precio acordado.'],
    ['t2', 'Rosa Condori', 'Electricista domiciliaria', 'electricidad', 'Centro Histórico', ['San Benito', 'San Roque'], 9, 'destacado', true,
      ['Instalaciones', 'Cortocircuitos', 'Duchas eléctricas'], [['Visita y diagnóstico', 40], ['Cambio de enchufe', 50], ['Instalación de ducha', 120]],
      'Instalaciones y reparaciones eléctricas en casas y tiendas. Trabajo con material certificado.'],
    ['t3', 'Wilber Choque', 'Electricista industrial', 'electricidad', 'Ciudad Satélite', ['San Gerardo'], 12, 'basico', false,
      ['Tableros', 'Cableado trifásico'], [['Diagnóstico', 60], ['Revisión de tablero', 150]],
      'Tableros y cableado para talleres y pequeños negocios.'],
    ['t4', 'Juan Quispe', 'Plomero', 'plomeria', 'San Benito', ['Centro Histórico', 'Cantumarca'], 15, 'destacado', true,
      ['Fugas de agua', 'Calefones', 'Desagües'], [['Visita y diagnóstico', 40], ['Reparación de fuga', 90], ['Destape de desagüe', 100]],
      'Atiendo fugas, destapes e instalación de artefactos sanitarios. Respondo el mismo día en el centro.'],
    ['t5', 'Freddy Apaza', 'Plomero y gasfitero', 'plomeria', 'San Gerardo', ['Ciudad Satélite'], 7, 'basico', true,
      ['Grifería', 'Inodoros'], [['Cambio de grifo', 50], ['Instalación de inodoro', 130]],
      'Arreglos de baño y cocina a precio justo.'],
    ['t6', 'Marcelo Flores', 'Cerrajero a domicilio', 'cerrajeria', 'Centro Histórico', ['San Roque', 'San Benito'], 10, 'destacado', true,
      ['Apertura de puertas', 'Cambio de chapas', 'Copias de llaves'], [['Apertura de puerta', 70], ['Cambio de chapa', 100]],
      'Apertura de puertas y cambio de chapas. Pido identificación del propietario antes de abrir.'],
    ['t7', 'Edson Villca', 'Mecánico automotriz', 'mecanica', 'Cantumarca', ['Las Delicias', 'San Benito'], 11, 'basico', true,
      ['Frenos', 'Afinado', 'Minibuses'], [['Revisión general', 80], ['Cambio de pastillas', 120]],
      'Taller y auxilio mecánico para autos livianos y minibuses.'],
    ['t8', 'Hernán Ticona', 'Maestro albañil', 'construccion', 'Las Delicias', ['San Roque'], 18, 'basico', true,
      ['Refacciones', 'Cerámica', 'Techos'], [['Jornal de maestro', 180], ['Colocado de cerámica por m²', 45]],
      'Refacciones, revoques y cerámica. Presupuesto sin costo para obras en mi zona.'],
    ['t9', 'Daniela Rojas', 'Diseñadora gráfica', 'diseno', 'San Gerardo', ['Centro Histórico'], 4, 'destacado', true,
      ['Logotipos', 'Redes sociales', 'Material impreso'], [['Afiche', 80], ['Logotipo básico', 250]],
      'Diseño para negocios y estudiantes: logos, publicaciones y afiches listos para imprimir.'],
    ['t10', 'Luis Cruz', 'Fotógrafo de eventos', 'fotografia', 'Villa Copacabana', ['Centro Histórico', 'Ciudad Satélite'], 8, 'basico', false,
      ['Graduaciones', 'Bodas', 'Productos'], [['Sesión de 1 hora', 200], ['Cobertura de evento', 600]],
      'Fotografía de eventos sociales y de productos para tiendas.'],
    ['t11', 'Gladys Nina', 'Fotógrafa de producto', 'fotografia', 'Centro Histórico', ['San Roque'], 5, 'basico', true,
      ['Productos', 'Retratos'], [['10 fotos de producto', 150]],
      'Fotos claras para vender en redes sociales.'],
    ['t12', 'Rubén Huanca', 'Técnico en línea blanca', 'mantenimiento', 'Ciudad Satélite', ['Villa Copacabana', 'San Gerardo'], 13, 'destacado', true,
      ['Lavadoras', 'Refrigeradores', 'Cocinas'], [['Diagnóstico', 50], ['Mantenimiento de lavadora', 130]],
      'Reparo lavadoras, refrigeradores y cocinas a domicilio.'],
    ['t13', 'Silvia Paco', 'Pintora de interiores', 'mantenimiento', 'San Benito', ['Cantumarca'], 6, 'basico', true,
      ['Pintura', 'Impermeabilizado'], [['Pintura por m²', 18]],
      'Pintado de ambientes y fachadas, con limpieza al terminar.'],
    ['t14', 'Álvaro Colque', 'Instalador de redes', 'computacion', 'Villa Copacabana', ['Ciudad Satélite'], 5, 'basico', true,
      ['Redes WiFi', 'Cámaras', 'Cableado'], [['Configuración de router', 50], ['Punto de red', 90]],
      'Redes para hogares, oficinas e internet en tiendas.'],
  ];

  const tecnicos = base.map((d, i) => ({
    id: d[0], nombre: d[1], oficio: d[2], cat: d[3], zona: d[4], cobertura: d[5], experiencia: d[6],
    plan: d[7], disponible: d[8], especialidades: d[9],
    precios: d[10].map(([servicio, desde]) => ({ servicio, desde })),
    descripcion: d[11],
    horario: i % 3 === 0 ? 'Lunes a sábado, 8:00 a 19:00' : 'Lunes a viernes, 9:00 a 18:00',
    telefono: '700 000 ' + String(i + 1).padStart(2, '0'),
    estado: 'publicado',
    fotos: d[9].slice(0, d[7] === 'destacado' ? 3 : 2).map((t) => ({ titulo: t })),
    vistas: 40 + ((i * 37) % 160),
  }));

  // Perfil en espera de revisión, para probar el panel del administrador.
  tecnicos.push({
    id: 't15', nombre: 'Néstor Poma', oficio: 'Cerrajero', cat: 'cerrajeria', zona: 'San Gerardo', cobertura: [], experiencia: 3,
    plan: 'basico', disponible: true, especialidades: ['Chapas', 'Candados'], precios: [{ servicio: 'Cambio de chapa', desde: 80 }],
    descripcion: 'Cambio y reparación de chapas.', horario: 'Lunes a viernes, 9:00 a 18:00', telefono: '700 000 15',
    estado: 'pendiente', fotos: [{ titulo: 'Chapas' }], vistas: 0,
  });

  const comentarios = {
    5: ['Llegó a la hora acordada y dejó todo funcionando.', 'Muy responsable, explicó el problema con claridad.', 'Buen precio y trabajo limpio. Lo volvería a llamar.'],
    4: ['Buen trabajo, aunque llegó un poco tarde.', 'Resolvió el problema; el precio fue el que me indicó.'],
    3: ['El arreglo quedó bien, pero tardó más de lo previsto.'],
  };
  const autores = ['Ana L.', 'Pedro G.', 'Lucía M.', 'Jorge T.', 'Carmen V.', 'Diego S.', 'Elena P.', 'Raúl C.'];
  const notas = [[5, 5, 4], [5, 5, 5, 4], [4, 3], [5, 5, 4, 5], [4, 4], [5, 4, 5], [4, 5], [5, 4], [5, 5], [4, 5, 4], [5], [5, 4, 4], [4], [5, 3]];
  const resenas = [];
  notas.forEach((lista, i) => lista.forEach((n, j) => {
    resenas.push({
      id: 'r' + i + '-' + j, tecnicoId: tecnicos[i].id, autor: autores[(i + j * 3) % autores.length],
      estrellas: n, texto: comentarios[n][(i + j) % comentarios[n].length],
      fecha: `2026-${String(11 - j).padStart(2, '0')}-${String(3 + ((i * 2) % 20)).padStart(2, '0')}`,
      estado: 'visible',
    });
  }));
  resenas.push({ id: 'r-den', tecnicoId: 't3', autor: 'Usuario 482', estrellas: 1, texto: 'Compren mis productos en este otro número.', fecha: '2026-11-20', estado: 'denunciada', motivo: 'Es publicidad, no habla de un servicio' });

  PY.semilla = {
    version: 1,
    sesion: null,
    zonas, categorias, tecnicos, resenas,
    solicitudes: [
      { id: 's1', tecnicoId: 't4', clienteId: 'maria', cliente: 'María Quispe', canal: 'whatsapp', texto: 'Tengo una fuga bajo el lavaplatos, ¿puede pasar hoy?', fecha: '2026-11-18', estado: 'completada', calificada: false },
      { id: 's2', tecnicoId: 'carlos', clienteId: 'x1', cliente: 'Pedro G.', canal: 'mensaje', texto: 'Mi laptop está muy lenta. ¿Cuánto cuesta el mantenimiento?', fecha: '2026-11-26', estado: 'nueva' },
      { id: 's3', tecnicoId: 'carlos', clienteId: 'x2', cliente: 'Lucía M.', canal: 'llamada', texto: 'Llamada para consultar por cambio de pantalla.', fecha: '2026-11-24', estado: 'aceptada' },
    ],
    favoritos: { maria: ['t2', 't6'] },
    anuncios: [
      { id: 'a1', negocio: 'Ferretería El Perno (ejemplo)', titulo: 'Materiales para tu próxima reparación', texto: 'Tubería, cables y herramientas en un solo lugar. Zona Centro.', estado: 'activo' },
      { id: 'a2', negocio: 'CompuSur (ejemplo)', titulo: 'Repuestos para laptops y celulares', texto: 'Pregunta por precios para técnicos registrados.', estado: 'activo' },
      { id: 'a3', negocio: 'Casa del Constructor (ejemplo)', titulo: 'Cemento y cerámica con entrega', texto: 'Envíos a Ciudad Satélite y San Gerardo.', estado: 'pendiente' },
    ],
    pagos: [
      { id: 'p1', quien: 'Rosa Condori', concepto: 'Membresía destacada mensual', monto: 35, fecha: '2026-11-02' },
      { id: 'p2', quien: 'Juan Quispe', concepto: 'Membresía destacada trimestral', monto: 95, fecha: '2026-11-05' },
      { id: 'p3', quien: 'Ferretería El Perno (ejemplo)', concepto: 'Espacio publicitario mensual', monto: 120, fecha: '2026-11-08' },
    ],
    metricas: { clientes: 128, busquedas: 642, contactos: 187 },
  };

  // Montos referenciales (el documento propone entre Bs 25 y 45 al mes).
  PY.precios = { mensual: 35, trimestral: 95, anuncio: 120 };
  PY.limiteFotos = 3;
})();
