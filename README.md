# Buscador Productos Mondelez Mayor

Página estática para buscar productos de Mondelez Mayor por nombre o código SAP. Muestra unidades por display, displays por caja, precio base IVA y PVP.

Los datos llegan del proxy desplegado en Railway (rama `Proxy`), que guarda el token del backend.

## Archivos

| Archivo | Contenido |
| --- | --- |
| `index.html` | Estructura de la página |
| `styles.css` | Estilos, incluido el modo oscuro |
| `script.js` | Carga de productos, búsqueda y resultados |

## Configuración

- La URL del proxy está en `PROXY_URL`, al inicio de `script.js`.
- Si cambia el nombre de una columna en el backend, se ajusta en `FIELD_MAP`.
- Si el proxy tiene configurada la variable `ALLOWED_ORIGINS` en Railway, debe incluir el dominio donde se publique la página.

## Publicación en GitHub Pages

En **Settings > Pages**, elegir *Deploy from a branch*, rama `Web` y carpeta `/ (root)`.
