<script setup lang="ts">
import AppHeader from './components/AppHeader.vue'
import ToastContainer from './components/ToastContainer.vue'
</script>

<template>
  <a class="saltar-contenido" href="#contenido">Saltar al contenido</a>
  <AppHeader />
  <main id="contenido" class="contenedor" tabindex="-1">
    <RouterView />
  </main>
  <footer class="pie">
    <p>FotoGest Pro · Bárbara Álvarez Requejo · CIFP Avilés 2026/2027</p>
  </footer>
  <ToastContainer />
</template>
