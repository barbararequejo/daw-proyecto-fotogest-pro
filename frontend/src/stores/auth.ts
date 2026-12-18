import { computed, reactive } from 'vue'
import { TOKEN_KEY } from '../services/apiClient'
import { authService, type DatosRegistro } from '../services/authService'
import type { RespuestaAuth, Usuario } from '../types'

interface EstadoAuth {
  usuario: Usuario | null
  cargado: boolean
}

const estado = reactive<EstadoAuth>({ usuario: null, cargado: false })

function guardarSesion(respuesta: RespuestaAuth) {
  localStorage.setItem(TOKEN_KEY, respuesta.token)
  estado.usuario = respuesta.user
}

/** Estado global de la sesión del usuario */
export const auth = {
  estado,
  usuario: computed(() => estado.usuario),
  autenticado: computed(() => estado.usuario !== null),
  esAdmin: computed(() => estado.usuario?.rol === 'admin'),
  nombre: computed(() => estado.usuario?.cliente?.nombre ?? (estado.usuario?.rol === 'admin' ? 'Administradora' : '')),

  /** Al abrir la app recupera el usuario si hay un token guardado */
  async inicializar() {
    if (estado.cargado) return
    if (localStorage.getItem(TOKEN_KEY)) {
      try {
        estado.usuario = await authService.yo()
      } catch {
        localStorage.removeItem(TOKEN_KEY)
        estado.usuario = null
      }
    }
    estado.cargado = true
  },

  async login(email: string, password: string) {
    guardarSesion(await authService.login(email, password))
  },

  async registro(datos: DatosRegistro) {
    guardarSesion(await authService.registro(datos))
  },

  async logout() {
    try {
      await authService.logout()
    } finally {
      localStorage.removeItem(TOKEN_KEY)
      estado.usuario = null
    }
  },
}
