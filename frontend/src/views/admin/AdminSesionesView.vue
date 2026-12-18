<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import { sesionService } from '../../services/sesionService'
import type { EstadoSesion, Sesion } from '../../types'
import { interpretarError } from '../../utils/errores'
import { ETIQUETA_ESTADO, formatearEuros, formatearFecha, totalesDeSesion } from '../../utils/formato'
import EstadoBadge from '../../components/EstadoBadge.vue'
import ErrorCarga from '../../components/ErrorCarga.vue'

const sesiones = ref<Sesion[]>([])
const filtro = ref<EstadoSesion | ''>('')
const cargando = ref(true)
const error = ref('')
const estados: EstadoSesion[] = ['pendiente', 'aceptada', 'rechazada', 'realizada', 'cancelada']

const resumen = computed(() => {
  const r: Record<string, number> = {}
  for (const s of sesiones.value) r[s.estado] = (r[s.estado] ?? 0) + 1
  return r
})

async function cargar() {
  cargando.value = true
  error.value = ''
  try {
    sesiones.value = await sesionService.listar(filtro.value)
  } catch (e) {
    error.value = interpretarError(e).mensaje
  } finally {
    cargando.value = false
  }
}

watch(filtro, cargar)
onMounted(cargar)
</script>

<template>
  <div class="cabecera-pagina">
    <h1>Panel de sesiones</h1>
    <div class="campo campo--en-linea">
      <label for="filtro">Filtrar por estado</label>
      <select id="filtro" v-model="filtro">
        <option value="">Todas</option>
        <option v-for="e in estados" :key="e" :value="e">{{ ETIQUETA_ESTADO[e] }}</option>
      </select>
    </div>
  </div>

  <p v-if="!cargando && !error && !filtro" class="resumen-estados">
    <span v-for="e in estados" :key="e"><EstadoBadge :estado="e" /> {{ resumen[e] ?? 0 }}</span>
  </p>

  <ErrorCarga v-if="error" :mensaje="error" @reintentar="cargar" />

  <div v-else class="tabla-contenedor">
    <table class="tabla tabla--interactiva">
      <caption class="visualmente-oculto">Sesiones de todos los clientes</caption>
      <thead>
        <tr>
          <th scope="col">Fecha</th><th scope="col">Cliente</th><th scope="col">Servicios</th>
          <th scope="col">Estado</th><th scope="col" class="num">Total</th><th scope="col"><span class="visualmente-oculto">Acciones</span></th>
        </tr>
      </thead>
      <tbody v-if="cargando">
        <tr v-for="n in 6" :key="n" aria-hidden="true">
          <td v-for="c in 6" :key="c"><div class="skeleton skeleton--linea"></div></td>
        </tr>
      </tbody>
      <tbody v-else-if="sesiones.length === 0">
        <tr><td colspan="6" class="vacio">No hay sesiones con este estado.</td></tr>
      </tbody>
      <tbody v-else>
        <tr v-for="s in sesiones" :key="s.id">
          <td>{{ formatearFecha(s.fecha_confirmada ?? s.fecha_solicitada) }}</td>
          <td>{{ s.cliente?.nombre }} {{ s.cliente?.apellidos }}</td>
          <td>{{ s.servicios.map((l) => l.nombre).join(', ') }}</td>
          <td><EstadoBadge :estado="s.estado" /></td>
          <td class="num">{{ formatearEuros(totalesDeSesion(s.servicios).total) }}</td>
          <td><RouterLink :to="`/sesiones/${s.id}`" class="boton boton--secundario boton--pequeno">Gestionar</RouterLink></td>
        </tr>
      </tbody>
    </table>
    <p v-if="cargando" class="visualmente-oculto" role="status">Cargando sesiones…</p>
  </div>
</template>
