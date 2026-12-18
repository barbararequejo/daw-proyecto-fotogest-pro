<script setup lang="ts">
/** Esqueleto de carga: reserva el hueco de las tarjetas mientras llegan los datos */
withDefaults(defineProps<{ cantidad?: number; filas?: boolean }>(), { cantidad: 3, filas: false })
</script>

<template>
  <div :class="filas ? 'skeleton-filas' : 'rejilla'" role="status" aria-label="Cargando contenido">
    <div v-for="n in cantidad" :key="n" class="skeleton-tarjeta" :class="{ 'skeleton-tarjeta--fila': filas }">
      <div class="skeleton skeleton--titulo"></div>
      <div class="skeleton skeleton--linea"></div>
      <div class="skeleton skeleton--linea skeleton--corta"></div>
    </div>
    <span class="visualmente-oculto">Cargando…</span>
  </div>
</template>
