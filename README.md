# Potoyork Servicios

Prototipo web de un marketplace que conecta a técnicos y profesionales independientes con clientes en Potosí, Bolivia. Es el trabajo final de la materia Emprendimientos Digitales (INF892) de la Universidad Autónoma Tomás Frías, gestión 2026.

Es solo front-end: no tiene servidor ni base de datos. Los datos son ficticios y los cambios se guardan en el `localStorage` del navegador.

## Funcionalidades

- Búsqueda de técnicos por categoría, zona, calificación y disponibilidad, en lista o mapa.
- Cliente: favoritos, solicitudes de contacto y reseñas.
- Técnico: panel de solicitudes, galería de trabajos y plan Destacado.
- Administrador: aprobación de perfiles, moderación de comentarios e indicadores.

El inicio de sesión, WhatsApp, las llamadas, los pagos QR, la verificación de identidad y el mapa son simulados.

## Tecnologías

HTML, CSS y JavaScript, sin frameworks ni dependencias que instalar.

## Cómo ejecutarlo

Abre `index.html` en el navegador. También puedes usar un servidor local:

```bash
python -m http.server 8000
```

Luego visita `http://localhost:8000`. El selector "Ver como" de la barra superior cambia entre visitante, cliente, técnico y administrador.

En [LEEME.txt](LEEME.txt) están la estructura de archivos y un guion de presentación.

## Licencias de terceros

- Tipografía Roboto: SIL Open Font License (`css/fuentes-LICENCIA.txt`).
- Iconos Lucide: licencia ISC (`js/iconos-LICENCIA.txt`).

## Autor

Kevin Bejarano Ruiz · [github.com/Kyokox1](https://github.com/Kyokox1)
