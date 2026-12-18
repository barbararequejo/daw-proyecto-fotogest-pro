<script setup lang="ts">
/** Botón que muestra un spinner y se deshabilita mientras dura la petición (evita dobles envíos) */
withDefaults(defineProps<{
  cargando?: boolean
  tipo?: 'button' | 'submit'
  variante?: 'primario' | 'secundario' | 'peligro'
  textoCargando?: string
}>(), { cargando: false, tipo: 'button', variante: 'primario', textoCargando: 'Enviando…' })
</script>

<template>
  <button
    :type="tipo"
    class="boton"
    :class="{ 'boton--secundario': variante === 'secundario', 'boton--peligro': variante === 'peligro' }"
    :disabled="cargando"
    :aria-busy="cargando"
  >
    <span v-if="cargando" class="spinner" aria-hidden="true"></span>
    <span>{{ cargando ? textoCargando : '' }}<slot v-if="!cargando" /></span>
  </button>
</template>
