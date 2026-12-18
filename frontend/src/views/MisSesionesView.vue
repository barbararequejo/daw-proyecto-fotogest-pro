<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { sesionService } from '../services/sesionService'
import type { Sesion } from '../types'
import { interpretarError } from '../utils/errores'
import { formatearDuracion, formatearEuros, formatearFecha, totalesDeSesion } from '../utils/formato'
import SkeletonTarjetas from '../components/SkeletonTarjetas.vue'
import ErrorCarga from '../components/ErrorCarga.vue'
import EstadoBadge from '../components/EstadoBadge.vue'

const sesiones = ref<Sesion[]>([])
const cargando = ref(true)
const error = ref('')

async function cargar() {
  cargando.value = true
  error.value = ''
  try {
    sesiones.value = await sesionService.listar()
  } catch (e) {
    error.value = interpretarError(e).mensaje
  } finally {
    cargando.value = false
  }
}

const duracionTotal = (s: Sesion) => s.servicios.reduce((m, l) => m + l.pivot.duracion_minutos, 0)

onMounted(cargar)
</script>

<template>
  <div class="cabecera-pagina">
    <h1>Mis sesiones</h1>
    <RouterLink to="/sesiones/nueva" class="boton">+ Solicitar sesión</RouterLink>
  </div>

  <SkeletonTarjetas v-if="cargando" :cantidad="3" filas />
  <ErrorCarga v-else-if="error" :mensaje="error" @reintentar="cargar" />

  <div v-else-if="sesiones.length === 0" class="vacio">
    <p>Todavía no has solicitado ninguna sesión.</p>
    <RouterLink to="/sesiones/nueva" class="boton">Solicitar mi primera sesión</RouterLink>
  </div>

  <ul v-else class="lista-sesiones" role="list">
    <li v-for="s in sesiones" :key="s.id">
      <RouterLink :to="`/sesiones/${s.id}`" class="fila-sesion">
        <div class="fila-sesion__principal">
          <p class="fila-sesion__fecha">{{ formatearFecha(s.fecha_confirmada ?? s.fecha_solicitada) }}</p>
          <p class="fila-sesion__servicios">{{ s.servicios.map((l) => l.nombre).join(' · ') }}</p>
          <p class="fila-sesion__lugar">{{ s.lugar ?? 'Lugar por concretar' }} · {{ formatearDuracion(duracionTotal(s)) }}</p>
        </div>
        <div class="fila-sesion__lateral">
          <EstadoBadge :estado="s.estado" />
          <p class="precio">{{ formatearEuros(totalesDeSesion(s.servicios).total) }}</p>
        </div>
      </RouterLink>
    </li>
  </ul>
</template>
