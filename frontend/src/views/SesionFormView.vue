<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { catalogoService } from '../services/catalogoService'
import { sesionService } from '../services/sesionService'
import { toast } from '../stores/toast'
import type { Servicio, Sesion } from '../types'
import { interpretarError } from '../utils/errores'
import { aInputFecha, deInputFecha, formatearDuracion, formatearEuros } from '../utils/formato'
import BotonCarga from '../components/BotonCarga.vue'
import ResumenImportes from '../components/ResumenImportes.vue'
import SkeletonTarjetas from '../components/SkeletonTarjetas.vue'
import ErrorCarga from '../components/ErrorCarga.vue'

const route = useRoute()
const router = useRouter()
const idSesion = computed(() => (route.params.id ? Number(route.params.id) : null))
const esEdicion = computed(() => idSesion.value !== null)

const catalogo = ref<Servicio[]>([])
const sesionOriginal = ref<Sesion | null>(null)
const cargando = ref(true)
const errorCarga = ref('')
const enviando = ref(false)
const errores = ref<Record<string, string>>({})

const form = reactive({
  fecha_solicitada: '',
  lugar: '',
  observaciones: '',
  servicios: [] as number[],
})

const manana = computed(() => {
  const d = new Date()
  d.setDate(d.getDate() + 1)
  return `${d.toISOString().slice(0, 10)}T00:00`
})

/** Precio de cada línea: si ya estaba contratada conserva su precio pactado; si es nueva, el del catálogo */
function precioLinea(servicio: Servicio): number {
  const existente = sesionOriginal.value?.servicios.find((l) => l.id === servicio.id)
  return Number(existente ? existente.pivot.precio_pactado : servicio.precio_base)
}

/** Servicios visibles: el catálogo disponible más los que ya tenía la sesión aunque se hayan desactivado */
const serviciosVisibles = computed(() => {
  const ids = new Set(catalogo.value.map((s) => s.id))
  const extra = (sesionOriginal.value?.servicios ?? []).filter((l) => !ids.has(l.id))
  return [...catalogo.value, ...extra]
})

const seleccionados = computed(() => serviciosVisibles.value.filter((s) => form.servicios.includes(s.id)))
const duracionTotal = computed(() => seleccionados.value.reduce((m, s) => m + s.duracion_minutos, 0))

async function cargar() {
  cargando.value = true
  errorCarga.value = ''
  try {
    const [servicios, sesion] = await Promise.all([
      catalogoService.listar(),
      idSesion.value ? sesionService.obtener(idSesion.value) : Promise.resolve(null),
    ])
    catalogo.value = servicios
    if (sesion) {
      if (sesion.estado !== 'pendiente') {
        toast.info('Solo se pueden modificar las solicitudes pendientes.')
        router.replace(`/sesiones/${sesion.id}`)
        return
      }
      sesionOriginal.value = sesion
      form.fecha_solicitada = aInputFecha(sesion.fecha_solicitada)
      form.lugar = sesion.lugar ?? ''
      form.observaciones = sesion.observaciones ?? ''
      form.servicios = sesion.servicios.map((l) => l.id)
    }
  } catch (e) {
    errorCarga.value = interpretarError(e).mensaje
  } finally {
    cargando.value = false
  }
}

async function enviar() {
  enviando.value = true
  errores.value = {}
  const datos = {
    fecha_solicitada: form.fecha_solicitada ? deInputFecha(form.fecha_solicitada) : '',
    lugar: form.lugar || null,
    observaciones: form.observaciones || null,
    servicios: form.servicios,
  }
  try {
    const sesion = esEdicion.value
      ? await sesionService.actualizar(idSesion.value!, datos)
      : await sesionService.crear(datos)
    toast.exito(esEdicion.value ? 'Solicitud actualizada correctamente.' : 'Solicitud enviada. La fotógrafa la revisará pronto.')
    router.push(`/sesiones/${sesion.id}`)
  } catch (e) {
    const err = interpretarError(e)
    errores.value = err.campos
    toast.error(Object.keys(err.campos).length ? 'Revisa los campos marcados en el formulario.' : err.mensaje)
  } finally {
    enviando.value = false
  }
}

onMounted(cargar)
</script>

<template>
  <div class="cabecera-pagina">
    <h1>{{ esEdicion ? 'Modificar solicitud' : 'Solicitar una sesión' }}</h1>
  </div>

  <SkeletonTarjetas v-if="cargando" :cantidad="4" />
  <ErrorCarga v-else-if="errorCarga" :mensaje="errorCarga" @reintentar="cargar" />

  <form v-else class="form-sesion" novalidate @submit.prevent="enviar">
    <fieldset class="bloque">
      <legend>1. Elige los servicios</legend>
      <p class="ayuda">Puedes combinar varios servicios en la misma sesión.</p>
      <p v-if="errores.servicios" id="error-servicios" class="campo__error" role="alert">{{ errores.servicios }}</p>

      <ul class="opciones" role="list" :aria-describedby="errores.servicios ? 'error-servicios' : undefined">
        <li v-for="s in serviciosVisibles" :key="s.id">
          <label class="opcion" :class="{ 'opcion--marcada': form.servicios.includes(s.id) }">
            <input v-model="form.servicios" type="checkbox" :value="s.id" />
            <span class="opcion__texto">
              <strong>{{ s.nombre }}</strong>
              <small>{{ s.descripcion }}</small>
            </span>
            <span class="opcion__precio">
              {{ formatearEuros(precioLinea(s)) }}
              <small>{{ formatearDuracion(s.duracion_minutos) }}</small>
            </span>
          </label>
        </li>
      </ul>
    </fieldset>

    <fieldset class="bloque">
      <legend>2. Fecha y lugar</legend>

      <div class="campo">
        <label for="fecha">Fecha y hora que prefieres</label>
        <input id="fecha" v-model="form.fecha_solicitada" type="datetime-local" :min="manana"
          :aria-invalid="!!errores.fecha_solicitada" :aria-describedby="errores.fecha_solicitada ? 'error-fecha' : undefined" />
        <p v-if="errores.fecha_solicitada" id="error-fecha" class="campo__error">{{ errores.fecha_solicitada }}</p>
      </div>

      <div class="campo">
        <label for="lugar">Lugar (opcional)</label>
        <input id="lugar" v-model.trim="form.lugar" type="text" maxlength="150" placeholder="Ej.: Playa de Salinas"
          :aria-invalid="!!errores.lugar" :aria-describedby="errores.lugar ? 'error-lugar' : undefined" />
        <p v-if="errores.lugar" id="error-lugar" class="campo__error">{{ errores.lugar }}</p>
      </div>

      <div class="campo">
        <label for="observaciones">Observaciones (opcional)</label>
        <textarea id="observaciones" v-model.trim="form.observaciones" rows="3" maxlength="2000"
          :aria-invalid="!!errores.observaciones" :aria-describedby="errores.observaciones ? 'error-observaciones' : undefined"></textarea>
        <p v-if="errores.observaciones" id="error-observaciones" class="campo__error">{{ errores.observaciones }}</p>
      </div>
    </fieldset>

    <aside class="bloque resumen" aria-labelledby="titulo-resumen">
      <h2 id="titulo-resumen">Resumen</h2>
      <p v-if="seleccionados.length === 0" class="ayuda">Aún no has elegido ningún servicio.</p>
      <ul v-else class="lineas" role="list">
        <li v-for="s in seleccionados" :key="s.id">
          <span>{{ s.nombre }}</span>
          <span>{{ formatearEuros(precioLinea(s)) }}</span>
        </li>
      </ul>
      <p class="ayuda">Duración estimada: {{ formatearDuracion(duracionTotal) }}</p>
      <ResumenImportes :precios="seleccionados.map(precioLinea)" />

      <BotonCarga tipo="submit" :cargando="enviando" :texto-cargando="esEdicion ? 'Guardando…' : 'Enviando solicitud…'" class="boton--bloque">
        {{ esEdicion ? 'Guardar cambios' : 'Enviar solicitud' }}
      </BotonCarga>
      <RouterLink :to="esEdicion ? `/sesiones/${idSesion}` : '/mis-sesiones'" class="enlace-cancelar">Cancelar</RouterLink>
    </aside>
  </form>
</template>
