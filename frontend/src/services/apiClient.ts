// src/services/apiClient.ts - Cliente HTTP centralizado de la API
import axios, { type AxiosError, type InternalAxiosRequestConfig } from 'axios'

export const TOKEN_KEY = 'auth_token'

export const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_URL, // Inyección por variable de entorno
  headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
  timeout: 10000,
})

// Interceptor de petición: inyecta el token en la cabecera Authorization
apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY)
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// Rutas en las que un 401 es una respuesta normal (credenciales incorrectas), no una sesión caducada
const RUTAS_SIN_RENOVACION = ['/auth/login', '/auth/registro', '/auth/renovar']

let renovacionEnCurso: Promise<string> | null = null

/** Pide un token nuevo una sola vez aunque varias peticiones fallen a la vez */
function renovarToken(): Promise<string> {
  if (!renovacionEnCurso) {
    renovacionEnCurso = apiClient
      .post('/auth/renovar')
      .then((res) => {
        const nuevo: string = res.data.data.token
        localStorage.setItem(TOKEN_KEY, nuevo)
        return nuevo
      })
      .finally(() => {
        renovacionEnCurso = null
      })
  }
  return renovacionEnCurso
}

type ConfigConReintento = InternalAxiosRequestConfig & { _reintentado?: boolean }

// Interceptor de respuesta: tratamiento centralizado del 401
apiClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const original = error.config as ConfigConReintento | undefined
    const url = original?.url ?? ''
    const esRutaAuth = RUTAS_SIN_RENOVACION.some((ruta) => url.endsWith(ruta))

    if (error.response?.status === 401 && original && !esRutaAuth) {
      // 1.º intento: renovar el token y repetir la petición original
      if (!original._reintentado && localStorage.getItem(TOKEN_KEY)) {
        original._reintentado = true
        try {
          const nuevo = await renovarToken()
          original.headers.Authorization = `Bearer ${nuevo}`
          return apiClient(original)
        } catch {
          // la renovación ha fallado: se cierra la sesión
        }
      }
      // Sin renovación posible: se elimina el token y se vuelve al login
      localStorage.removeItem(TOKEN_KEY)
      window.location.href = '/login?expired=true'
    }

    return Promise.reject(error)
  },
)
