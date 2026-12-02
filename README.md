# Proxy Productos Mondelez Mayor

Proxy en Node/Express que consulta los productos de Mondelez Mayor sin exponer el token del backend en la web.

## Rutas

| Método | Ruta | Descripción |
| --- | --- | --- |
| GET | `/` | Healthcheck |
| GET | `/api/mondelez/productos-mayor` | Lista de productos. Los parámetros de query se reenvían al backend. |

Si el backend responde 404, el proxy devuelve `[]`.

## Variables de entorno

| Variable | Obligatoria | Descripción |
| --- | --- | --- |
| `API_TOKEN` | Sí | Token del backend, sin la palabra `Token` |
| `ALLOWED_ORIGINS` | No | Orígenes permitidos por CORS, separados por coma. Vacío = todos |
| `PORT` | No | Puerto. Railway lo asigna automáticamente (3000 por defecto) |

## Uso local

Requiere Node 20.6 o superior.

1. Copiar `.env.example` como `.env` y completar `API_TOKEN`.
2. Ejecutar:

```bash
npm install
npm run dev
```

## Despliegue en Railway

1. Crear un servicio desde este repositorio y elegir la rama `Proxy`.
2. Configurar `API_TOKEN` y `ALLOWED_ORIGINS` en **Variables**.
3. Generar el dominio público en **Settings > Networking**.
