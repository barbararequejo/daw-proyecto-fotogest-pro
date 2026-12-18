<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { catalogoService } from '../services/catalogoService'
import { auth } from '../stores/auth'
import type { Servicio } from '../types'
import { interpretarError } from '../utils/errores'
import { formatearDuracion, formatearEuros } from '../utils/formato'
import SkeletonTarjetas from '../components/SkeletonTarjetas.vue'
import ErrorCarga from '../components/ErrorCarga.vue'

const servicios = ref<Servicio[]>([])
const cargando = ref(true)
const error = ref('')

async function cargar() {
  cargando.value = true
  error.value = ''
  try {
    servicios.value = await catalogoService.listar()
  } catch (e) {
    error.value = interpretarError(e).mensaje
  } finally {
    cargando.value = false
  }
}

onMounted(cargar)
</script>

<template>
  <section class="hero">
    <h1>Fotografía de bodas y momentos que se quedan</h1>
    <p>Consulta los servicios, solicita tu sesión y recibe tus fotografías en tu galería privada.</p>
    <RouterLink v-if="!auth.autenticado.value" to="/registro" class="boton">Crear cuenta y reservar</RouterLink>
    <RouterLink v-else-if="!auth.esAdmin.value" to="/sesiones/nueva" class="boton">Solicitar una sesión</RouterLink>
  </section>

  <h2 class="titulo-seccion">Servicios</h2>

  <SkeletonTarjetas v-if="cargando" :cantidad="6" />
  <ErrorCarga v-else-if="error" :mensaje="error" @reintentar="cargar" />
  <p v-else-if="servicios.length === 0" class="vacio">Ahora mismo no hay servicios disponibles.</p>

  <ul v-else class="rejilla" role="list">
    <li v-for="s in servicios" :key="s.id" class="tarjeta">
      <h3 class="tarjeta__titulo">{{ s.nombre }}</h3>
      <p class="tarjeta__texto">{{ s.descripcion }}</p>
      <div class="tarjeta__pie">
        <span class="precio">{{ formatearEuros(s.precio_base) }} <small>+ IVA</small></span>
        <span class="duracion">{{ formatearDuracion(s.duracion_minutos) }}</span>
      </div>
    </li>
  </ul>
</template>
