import { apiClient } from './apiClient'
import type { RespuestaAuth, Usuario } from '../types'

export interface DatosRegistro {
  email: string
  password: string
  password_confirmation: string
  nombre: string
  apellidos: string
  telefono?: string
}

export const authService = {
  async login(email: string, password: string): Promise<RespuestaAuth> {
    const { data } = await apiClient.post('/auth/login', { email, password })
    return data.data
  },
  async registro(datos: DatosRegistro): Promise<RespuestaAuth> {
    const { data } = await apiClient.post('/auth/registro', datos)
    return data.data
  },
  async yo(): Promise<Usuario> {
    const { data } = await apiClient.get('/auth/yo')
    return data.data
  },
  async logout(): Promise<void> {
    await apiClient.post('/auth/logout')
  },
}
