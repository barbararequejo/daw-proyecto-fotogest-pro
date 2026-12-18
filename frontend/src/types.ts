// Tipos de los datos que devuelve la API de FotoGest Pro

export type Rol = 'admin' | 'cliente'
export type EstadoSesion = 'pendiente' | 'aceptada' | 'rechazada' | 'realizada' | 'cancelada'
export type EstadoPago = 'pendiente' | 'pagado' | 'devuelto'
export type MetodoPago = 'efectivo' | 'transferencia' | 'bizum' | 'tarjeta'

export interface Cliente {
  id: number
  user_id: number
  nombre: string
  apellidos: string
  telefono: string | null
}

export interface Usuario {
  id: number
  email: string
  rol: Rol
  cliente: Cliente | null
}

export interface Servicio {
  id: number
  nombre: string
  descripcion: string
  precio_base: string
  duracion_minutos: number
  disponible: boolean
}

/** Atributos propios de la tabla intermedia sesion_servicio (relación M:N) */
export interface LineaServicio {
  precio_pactado: string
  duracion_minutos: number
  extras_incluidos: string | null
}

export interface ServicioEnSesion extends Servicio {
  pivot: LineaServicio
}

export interface Sesion {
  id: number
  cliente_id: number
  fecha_solicitada: string
  fecha_confirmada: string | null
  lugar: string | null
  estado: EstadoSesion
  observaciones: string | null
  created_at: string
  cliente?: Cliente
  servicios: ServicioEnSesion[]
}

export interface Pago {
  id: number
  sesion_id: number
  importe: string
  fecha_pago: string
  estado: EstadoPago
  metodo_pago: MetodoPago
  concepto: string | null
}

export interface Fotografia {
  id: number
  sesion_id: number
  nombre_archivo: string
  tamano_kb: number | null
  descripcion: string | null
  created_at: string
}

export interface RespuestaAuth {
  token: string
  token_type: 'Bearer'
  expires_in: number
  user: Usuario
}

/** Error con formato RFC 9457 (Problem Details) */
export interface ProblemDetails {
  type: string
  title: string
  status: number
  detail: string
  instance: string
  errors?: { field: string; message: string }[]
}
