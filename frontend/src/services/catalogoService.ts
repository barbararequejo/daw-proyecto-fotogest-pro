import { apiClient } from './apiClient'
import type { Servicio } from '../types'

export interface DatosServicio {
  nombre: string
  descripcion: string
  precio_base: number
  duracion_minutos: number
  disponible?: boolean
}

export const catalogoService = {
  async listar(): Promise<Servicio[]> {
    const { data } = await apiClient.get('/servicios')
    return data.data
  },
  async listarAdmin(): Promise<Servicio[]> {
    const { data } = await apiClient.get('/admin/servicios')
    return data.data
  },
  async crear(datos: DatosServicio): Promise<Servicio> {
    const { data } = await apiClient.post('/admin/servicios', datos)
    return data.data
  },
  async actualizar(id: number, datos: Partial<DatosServicio>): Promise<Servicio> {
    const { data } = await apiClient.put(`/admin/servicios/${id}`, datos)
    return data.data
  },
}
