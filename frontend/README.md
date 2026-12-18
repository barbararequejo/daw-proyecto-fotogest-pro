# FotoGest Pro · Frontend

Interfaz web de FotoGest Pro hecha con **Vue 3 + TypeScript + Vite**. Consume la API REST de Laravel de la carpeta `backend`.

## Requisitos

- Node.js 20 o superior y npm.
- La API en marcha (en local, `php artisan serve` en el puerto 8000).

## Puesta en marcha en local

```bash
cd frontend
npm install
cp .env.example .env.local   # en Windows: copy .env.example .env.local
npm run dev                  # http://localhost:5173
```

## Variables de entorno

| Variable | Uso | Local | Producción (Vercel) |
|---|---|---|---|
| `VITE_API_URL` | URL base de la API | `http://127.0.0.1:8000/api/v1` | `https://daw-proyecto-fotogest-pro-production.up.railway.app/api/v1` |

## Estructura

| Carpeta | Contenido |
|---|---|
| `src/services` | `apiClient.ts` (axios con token, renovación y 401) y un servicio por recurso |
| `src/stores` | Estado global con `reactive`: sesión del usuario y avisos (toasts) |
| `src/router` | Rutas y guards por rol (`/403` si el rol no coincide) |
| `src/views` | Pantallas del cliente y del panel de administración (`views/admin`) |
| `src/components` | Piezas reutilizables: cabecera, botón con spinner, skeletons, toasts… |
| `src/utils` | Formato de euros y fechas, cálculo de IVA y lectura de errores RFC 9457 |

## Despliegue

Se despliega en **Vercel** con la carpeta raíz `frontend`. `vercel.json` redirige todas las rutas a `index.html` para que funcione el router.
