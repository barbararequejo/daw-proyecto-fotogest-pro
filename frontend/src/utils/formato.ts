import type { EstadoSesion, ServicioEnSesion } from '../types'

export const IVA = 0.21

// La API guarda la hora tal como la escribe el usuario (zona UTC del servidor),
// así que se muestra en UTC para no desplazarla.
const euros = new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR' })
const fechaLarga = new Intl.DateTimeFormat('es-ES', { dateStyle: 'long', timeStyle: 'short', timeZone: 'UTC' })
const fechaCorta = new Intl.DateTimeFormat('es-ES', { dateStyle: 'medium', timeZone: 'UTC' })

export const formatearEuros = (valor: number | string) => euros.format(Number(valor))
export const formatearFecha = (iso: string) => fechaLarga.format(new Date(iso))
export const formatearFechaCorta = (iso: string) => fechaCorta.format(new Date(iso))

export function formatearDuracion(minutos: number): string {
  const h = Math.floor(minutos / 60)
  const m = minutos % 60
  if (h === 0) return `${m} min`
  return m === 0 ? `${h} h` : `${h} h ${m} min`
}

/** Base imponible, IVA y total a partir de los precios de las líneas */
export function calcularTotales(precios: number[]) {
  const base = precios.reduce((suma, p) => suma + p, 0)
  const iva = Math.round(base * IVA * 100) / 100
  return { base, iva, total: base + iva }
}

export const totalesDeSesion = (servicios: ServicioEnSesion[]) =>
  calcularTotales(servicios.map((s) => Number(s.pivot.precio_pactado)))

export const ETIQUETA_ESTADO: Record<EstadoSesion, string> = {
  pendiente: 'Pendiente',
  aceptada: 'Aceptada',
  rechazada: 'Rechazada',
  realizada: 'Realizada',
  cancelada: 'Cancelada',
}

/** Convierte una fecha ISO al formato que espera <input type="datetime-local"> */
export function aInputFecha(iso: string): string {
  const d = new Date(iso)
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}T${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}`
}

/** Convierte el valor de <input type="datetime-local"> al formato de la API */
export const deInputFecha = (valor: string) => valor.replace('T', ' ')
