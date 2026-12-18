<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { sesionService } from '../services/sesionService'
import { auth } from '../stores/auth'
import { toast } from '../stores/toast'
import type { EstadoSesion, Fotografia, Pago, Sesion } from '../types'
import { interpretarError } from '../utils/errores'
import { aInputFecha, deInputFecha, ETIQUETA_ESTADO, formatearDuracion, formatearEuros, formatearFecha, formatearFechaCorta } from '../utils/formato'
import BotonCarga from '../components/BotonCarga.vue'
import EstadoBadge from '../components/EstadoBadge.vue'
import ErrorCarga from '../components/ErrorCarga.vue'
import ResumenImportes from '../components/ResumenImportes.vue'
import SkeletonTarjetas from '../components/SkeletonTarjetas.vue'

const route = useRoute()
const router = useRouter()
const id = Number(route.params.id)

const sesion = ref<Sesion | null>(null)
const pagos = ref<Pago[]>([])
const fotos = ref<Fotografia[]>([])
const cargando = ref(true)
const error = ref('')

const cancelando = ref(false)
const cambiandoEstado = ref(false)
const guardandoLinea = ref<number | null>(null)
const registrandoPago = ref(false)

const formEstado = reactive({ estado: '' as EstadoSesion | '', fecha_confirmada: '' })
const erroresEstado = ref<Record<string, string>>({})
const precios = reactive<Record<number, string>>({})
const erroresLinea = ref<Record<number, string>>({})
const formPago = reactive({ importe: '', fecha_pago: new Date().toISOString().slice(0, 10), metodo_pago: 'bizum', estado: 'pagado', concepto: '' })
const erroresPago = ref<Record<string, string>>({})

const esAdmin = auth.esAdmin
const puedeModificar = computed(() => !esAdmin.value && sesion.value?.estado === 'pendiente')
const puedeCancelar = computed(() => !esAdmin.value && ['pendiente', 'aceptada'].includes(sesion.value?.estado ?? ''))
const totalPagado = computed(() => pagos.value.filter((p) => p.estado === 'pagado').reduce((s, p) => s + Number(p.importe), 0))
const estados: EstadoSesion[] = ['pendiente', 'aceptada', 'rechazada', 'realizada', 'cancelada']

function aplicarSesion(s: Sesion) {
  sesion.value = s
  formEstado.estado = s.estado
  formEstado.fecha_confirmada = aInputFecha(s.fecha_confirmada ?? s.fecha_solicitada)
  for (const l of s.servicios) precios[l.id] = l.pivot.precio_pactado
}

async function cargar() {
  cargando.value = true
  error.value = ''
  try {
    const [s, p, f] = await Promise.all([sesionService.obtener(id), sesionService.pagos(id), sesionService.fotografias(id)])
    aplicarSesion(s)
    pagos.value = p
    fotos.value = f
  } catch (e) {
    const err = interpretarError(e)
    if (err.status === 403) router.replace('/403')
    else error.value = err.mensaje
  } finally {
    cargando.value = false
  }
}

async function cancelar() {
  if (!window.confirm('¿Seguro que quieres cancelar esta sesión?')) return
  cancelando.value = true
  try {
    aplicarSesion(await sesionService.cancelar(id))
    toast.exito('La sesión se ha cancelado.')
  } catch (e) {
    toast.error(interpretarError(e).mensaje)
  } finally {
    cancelando.value = false
  }
}

async function guardarEstado() {
  if (!formEstado.estado) return
  cambiandoEstado.value = true
  erroresEstado.value = {}
  try {
    const fecha = formEstado.estado === 'aceptada' ? deInputFecha(formEstado.fecha_confirmada) : undefined
    aplicarSesion(await sesionService.cambiarEstado(id, formEstado.estado, fecha))
    toast.exito(`Estado actualizado a «${ETIQUETA_ESTADO[formEstado.estado]}».`)
  } catch (e) {
    const err = interpretarError(e)
    erroresEstado.value = err.campos
    toast.error(err.mensaje)
  } finally {
    cambiandoEstado.value = false
  }
}

async function guardarPrecio(servicioId: number) {
  guardandoLinea.value = servicioId
  erroresLinea.value = {}
  try {
    aplicarSesion(await sesionService.actualizarLinea(id, servicioId, { precio_pactado: precios[servicioId] }))
    toast.exito('Precio pactado actualizado.')
  } catch (e) {
    const err = interpretarError(e)
    erroresLinea.value = { [servicioId]: err.campos.precio_pactado ?? err.mensaje }
    toast.error(err.mensaje)
  } finally {
    guardandoLinea.value = null
  }
}

async function registrarPago() {
  registrandoPago.value = true
  erroresPago.value = {}
  try {
    const pago = await sesionService.registrarPago(id, {
      importe: Number(formPago.importe),
      fecha_pago: formPago.fecha_pago,
      metodo_pago: formPago.metodo_pago as Pago['metodo_pago'],
      estado: formPago.estado as Pago['estado'],
      concepto: formPago.concepto || undefined,
    })
    pagos.value = [...pagos.value, pago]
    formPago.importe = ''
    formPago.concepto = ''
    toast.exito('Pago registrado.')
  } catch (e) {
    const err = interpretarError(e)
    erroresPago.value = err.campos
    toast.error(Object.keys(err.campos).length ? 'Revisa los datos del pago.' : err.mensaje)
  } finally {
    registrandoPago.value = false
  }
}

onMounted(cargar)
</script>

<template>
  <RouterLink :to="esAdmin ? '/admin' : '/mis-sesiones'" class="volver">← Volver</RouterLink>

  <SkeletonTarjetas v-if="cargando" :cantidad="3" filas />
  <ErrorCarga v-else-if="error" :mensaje="error" @reintentar="cargar" />

  <template v-else-if="sesion">
    <div class="cabecera-pagina">
      <div>
        <h1>Sesión del {{ formatearFecha(sesion.fecha_confirmada ?? sesion.fecha_solicitada) }}</h1>
        <p class="subtitulo">
          <EstadoBadge :estado="sesion.estado" />
          <span v-if="esAdmin && sesion.cliente"> · {{ sesion.cliente.nombre }} {{ sesion.cliente.apellidos }}</span>
          <span> · {{ sesion.lugar ?? 'Lugar por concretar' }}</span>
        </p>
      </div>
      <div class="acciones">
        <RouterLink v-if="puedeModificar" :to="`/sesiones/${sesion.id}/editar`" class="boton boton--secundario">Modificar</RouterLink>
        <BotonCarga v-if="puedeCancelar" variante="peligro" :cargando="cancelando" texto-cargando="Cancelando…" @click="cancelar">Cancelar sesión</BotonCarga>
      </div>
    </div>

    <div class="detalle">
      <section class="bloque" aria-labelledby="t-servicios">
        <h2 id="t-servicios">Servicios contratados</h2>
        <div class="tabla-contenedor">
          <table class="tabla">
            <caption class="visualmente-oculto">Líneas de la sesión con sus condiciones pactadas</caption>
            <thead>
              <tr><th scope="col">Servicio</th><th scope="col">Duración</th><th scope="col">Extras</th><th scope="col" class="num">Precio pactado</th></tr>
            </thead>
            <tbody>
              <tr v-for="l in sesion.servicios" :key="l.id">
                <td>{{ l.nombre }}</td>
                <td>{{ formatearDuracion(l.pivot.duracion_minutos) }}</td>
                <td>{{ l.pivot.extras_incluidos ?? '—' }}</td>
                <td class="num">
                  <form v-if="esAdmin" class="precio-editable" novalidate @submit.prevent="guardarPrecio(l.id)">
                    <label :for="`precio-${l.id}`" class="visualmente-oculto">Precio pactado de {{ l.nombre }}</label>
                    <input :id="`precio-${l.id}`" v-model="precios[l.id]" type="number" min="0" step="0.01" inputmode="decimal"
                      :aria-invalid="!!erroresLinea[l.id]" :aria-describedby="erroresLinea[l.id] ? `error-precio-${l.id}` : undefined" />
                    <BotonCarga tipo="submit" variante="secundario" class="boton--pequeno" :cargando="guardandoLinea === l.id" texto-cargando="…">Guardar</BotonCarga>
                    <p v-if="erroresLinea[l.id]" :id="`error-precio-${l.id}`" class="campo__error">{{ erroresLinea[l.id] }}</p>
                  </form>
                  <span v-else>{{ formatearEuros(l.pivot.precio_pactado) }}</span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <ResumenImportes :precios="sesion.servicios.map((l) => Number(l.pivot.precio_pactado))" />
        <p v-if="sesion.observaciones" class="observaciones"><strong>Observaciones:</strong> {{ sesion.observaciones }}</p>
      </section>

      <section v-if="esAdmin" class="bloque" aria-labelledby="t-estado">
        <h2 id="t-estado">Gestionar estado</h2>
        <form novalidate @submit.prevent="guardarEstado">
          <div class="campo">
            <label for="estado">Estado de la sesión</label>
            <select id="estado" v-model="formEstado.estado" :aria-invalid="!!erroresEstado.estado">
              <option v-for="e in estados" :key="e" :value="e">{{ ETIQUETA_ESTADO[e] }}</option>
            </select>
            <p v-if="erroresEstado.estado" class="campo__error">{{ erroresEstado.estado }}</p>
          </div>
          <div v-if="formEstado.estado === 'aceptada'" class="campo">
            <label for="fecha-confirmada">Fecha confirmada</label>
            <input id="fecha-confirmada" v-model="formEstado.fecha_confirmada" type="datetime-local"
              :aria-invalid="!!erroresEstado.fecha_confirmada" :aria-describedby="erroresEstado.fecha_confirmada ? 'error-fecha-confirmada' : undefined" />
            <p v-if="erroresEstado.fecha_confirmada" id="error-fecha-confirmada" class="campo__error">{{ erroresEstado.fecha_confirmada }}</p>
          </div>
          <BotonCarga tipo="submit" :cargando="cambiandoEstado" texto-cargando="Guardando…">Guardar estado</BotonCarga>
        </form>
      </section>

      <section class="bloque" aria-labelledby="t-pagos">
        <h2 id="t-pagos">Pagos</h2>
        <p v-if="pagos.length === 0" class="ayuda">No hay pagos registrados.</p>
        <ul v-else class="lineas" role="list">
          <li v-for="p in pagos" :key="p.id">
            <span>{{ p.concepto ?? 'Pago' }} · {{ formatearFechaCorta(p.fecha_pago) }} · {{ p.metodo_pago }}</span>
            <span><span class="etiqueta-pago" :class="`etiqueta-pago--${p.estado}`">{{ p.estado }}</span> {{ formatearEuros(p.importe) }}</span>
          </li>
        </ul>
        <p class="ayuda">Total pagado: <strong>{{ formatearEuros(totalPagado) }}</strong></p>

        <form v-if="esAdmin" class="form-pago" novalidate @submit.prevent="registrarPago">
          <h3>Registrar pago</h3>
          <div class="campos-linea">
            <div class="campo">
              <label for="importe">Importe (€)</label>
              <input id="importe" v-model="formPago.importe" type="number" min="0" step="0.01" inputmode="decimal"
                :aria-invalid="!!erroresPago.importe" :aria-describedby="erroresPago.importe ? 'error-importe' : undefined" />
              <p v-if="erroresPago.importe" id="error-importe" class="campo__error">{{ erroresPago.importe }}</p>
            </div>
            <div class="campo">
              <label for="fecha-pago">Fecha</label>
              <input id="fecha-pago" v-model="formPago.fecha_pago" type="date" :aria-invalid="!!erroresPago.fecha_pago" />
              <p v-if="erroresPago.fecha_pago" class="campo__error">{{ erroresPago.fecha_pago }}</p>
            </div>
            <div class="campo">
              <label for="metodo">Método</label>
              <select id="metodo" v-model="formPago.metodo_pago">
                <option value="bizum">Bizum</option><option value="transferencia">Transferencia</option>
                <option value="efectivo">Efectivo</option><option value="tarjeta">Tarjeta</option>
              </select>
            </div>
            <div class="campo">
              <label for="estado-pago">Estado</label>
              <select id="estado-pago" v-model="formPago.estado">
                <option value="pagado">Pagado</option><option value="pendiente">Pendiente</option><option value="devuelto">Devuelto</option>
              </select>
            </div>
          </div>
          <div class="campo">
            <label for="concepto">Concepto (opcional)</label>
            <input id="concepto" v-model.trim="formPago.concepto" type="text" maxlength="150" placeholder="Ej.: Señal de reserva (30 %)" />
          </div>
          <BotonCarga tipo="submit" :cargando="registrandoPago" texto-cargando="Registrando…">Registrar pago</BotonCarga>
        </form>
      </section>

      <section class="bloque" aria-labelledby="t-galeria">
        <h2 id="t-galeria">Galería privada</h2>
        <p v-if="fotos.length === 0" class="ayuda">Las fotografías aparecerán aquí cuando la sesión esté realizada.</p>
        <ul v-else class="lineas" role="list">
          <li v-for="f in fotos" :key="f.id">
            <span>{{ f.nombre_archivo }}</span>
            <span class="ayuda">{{ f.descripcion ?? '' }}</span>
          </li>
        </ul>
      </section>
    </div>
  </template>
</template>
