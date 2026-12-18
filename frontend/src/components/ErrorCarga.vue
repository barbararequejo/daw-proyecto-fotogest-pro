<script setup lang="ts">
/** Mensaje amable cuando una lista no se ha podido cargar, con opción de reintentar */
defineProps<{ mensaje: string }>()
defineEmits<{ reintentar: [] }>()
</script>

<template>
  <div class="aviso aviso--error" role="alert">
    <p>{{ mensaje }}</p>
    <button type="button" class="boton boton--secundario boton--pequeno" @click="$emit('reintentar')">Reintentar</button>
  </div>
</template>
