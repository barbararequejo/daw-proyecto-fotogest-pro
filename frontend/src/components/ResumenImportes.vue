<script setup lang="ts">
import { computed } from 'vue'
import { calcularTotales, formatearEuros } from '../utils/formato'

/** Desglose de la transacción: base imponible, IVA (21 %) y total */
const props = defineProps<{ precios: number[] }>()
const totales = computed(() => calcularTotales(props.precios))
</script>

<template>
  <dl class="importes" aria-live="polite">
    <div><dt>Base imponible</dt><dd>{{ formatearEuros(totales.base) }}</dd></div>
    <div><dt>IVA (21 %)</dt><dd>{{ formatearEuros(totales.iva) }}</dd></div>
    <div class="importes__total"><dt>Total</dt><dd>{{ formatearEuros(totales.total) }}</dd></div>
  </dl>
</template>
