import axios from 'axios'
import type { ProblemDetails } from '../types'

export interface ErrorApi {
  mensaje: string
  campos: Record<string, string>
  status: number | null
}

/**
 * Convierte cualquier error de una petición en un mensaje legible para la interfaz.
 * Los errores 422 (RFC 9457) se separan por campo para mostrarlos bajo cada input.
 */
export function interpretarError(error: unknown): ErrorApi {
  if (axios.isAxiosError(error)) {
    if (!error.response) {
      const mensaje = error.code === 'ECONNABORTED'
        ? 'El servidor tarda demasiado en responder. Inténtalo de nuevo.'
        : 'No hay conexión con el servidor. Revisa tu conexión a internet.'
      return { mensaje, campos: {}, status: null }
    }

    const problema = error.response.data as Partial<ProblemDetails> | undefined
    const campos: Record<string, string> = {}
    for (const e of problema?.errors ?? []) {
      const campo = e.field.split('.')[0] // servicios.0 -> servicios
      campos[campo] ??= e.message
    }

    const status = error.response.status
    const mensaje = typeof problema?.detail === 'string' && problema.detail
      ? problema.detail
      : status >= 500
        ? 'Se ha producido un error en el servidor. Inténtalo más tarde.'
        : 'No se ha podido completar la operación.'

    return { mensaje, campos, status }
  }
  return { mensaje: 'Se ha producido un error inesperado.', campos: {}, status: null }
}
