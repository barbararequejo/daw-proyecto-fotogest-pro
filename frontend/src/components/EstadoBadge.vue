<script setup lang="ts">
import type { EstadoSesion } from '../types'
import { ETIQUETA_ESTADO } from '../utils/formato'

defineProps<{ estado: EstadoSesion }>()
</script>

<template>
  <span class="badge" :class="`badge--${estado}`">{{ ETIQUETA_ESTADO[estado] }}</span>
</template>
