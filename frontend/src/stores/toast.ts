import { reactive } from 'vue'

export type TipoToast = 'exito' | 'error' | 'info'

export interface Toast {
  id: number
  tipo: TipoToast
  mensaje: string
}

let siguienteId = 1

export const toasts = reactive<Toast[]>([])

export function cerrarToast(id: number) {
  const i = toasts.findIndex((t) => t.id === id)
  if (i !== -1) toasts.splice(i, 1)
}

function mostrar(tipo: TipoToast, mensaje: string, duracion = 4500) {
  const id = siguienteId++
  toasts.push({ id, tipo, mensaje })
  window.setTimeout(() => cerrarToast(id), duracion)
}

/** Notificaciones flotantes temporales (no intrusivas) */
export const toast = {
  exito: (mensaje: string) => mostrar('exito', mensaje),
  error: (mensaje: string) => mostrar('error', mensaje, 6500),
  info: (mensaje: string) => mostrar('info', mensaje),
}
