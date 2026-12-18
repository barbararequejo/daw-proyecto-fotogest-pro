import { apiClient } from './apiClient'
import type { EstadoSesion, Fotografia, LineaServicio, MetodoPago, EstadoPago, Pago, Sesion } from '../types'

export interface DatosSesion {
  fecha_solicitada: string
  lugar?: string | null
  observaciones?: string | null
  servicios: number[]
}

export interface DatosPago {
  importe: number
  fecha_pago: string
  metodo_pago: MetodoPago
  estado: EstadoPago
  concepto?: string
}

export const sesionService = {
  async listar(estado?: EstadoSesion | ''): Promise<Sesion[]> {
    const { data } = await apiClient.get('/sesiones', { params: estado ? { estado } : {} })
    return data.data
  },
  async obtener(id: number): Promise<Sesion> {
    const { data } = await apiClient.get(`/sesiones/${id}`)
    return data.data
  },
  async crear(datos: DatosSesion): Promise<Sesion> {
    const { data } = await apiClient.post('/sesiones', datos)
    return data.data
  },
  async actualizar(id: number, datos: Partial<DatosSesion>): Promise<Sesion> {
    const { data } = await apiClient.put(`/sesiones/${id}`, datos)
    return data.data
  },
  async cancelar(id: number): Promise<Sesion> {
    const { data } = await apiClient.patch(`/sesiones/${id}/cancelar`)
    return data.data
  },
  async pagos(id: number): Promise<Pago[]> {
    const { data } = await apiClient.get(`/sesiones/${id}/pagos`)
    return data.data
  },
  async fotografias(id: number): Promise<Fotografia[]> {
    const { data } = await apiClient.get(`/sesiones/${id}/fotografias`)
    return data.data
  },

  // ---- Administración ----
  async cambiarEstado(id: number, estado: EstadoSesion, fechaConfirmada?: string): Promise<Sesion> {
    const { data } = await apiClient.patch(`/admin/sesiones/${id}/estado`, {
      estado,
      fecha_confirmada: fechaConfirmada || null,
    })
    return data.data
  },
  async actualizarLinea(id: number, servicioId: number, datos: Partial<LineaServicio>): Promise<Sesion> {
    const { data } = await apiClient.put(`/admin/sesiones/${id}/servicios/${servicioId}`, datos)
    return data.data
  },
  async registrarPago(id: number, datos: DatosPago): Promise<Pago> {
    const { data } = await apiClient.post(`/admin/sesiones/${id}/pagos`, datos)
    return data.data
  },
}
