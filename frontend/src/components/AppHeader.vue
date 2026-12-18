<script setup lang="ts">
import { ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { auth } from '../stores/auth'
import { toast } from '../stores/toast'

const router = useRouter()
const route = useRoute()
const menuAbierto = ref(false)
const saliendo = ref(false)

watch(() => route.fullPath, () => { menuAbierto.value = false })

async function cerrarSesion() {
  saliendo.value = true
  try {
    await auth.logout()
    toast.info('Has cerrado la sesión.')
    router.push({ name: 'catalogo' })
  } finally {
    saliendo.value = false
  }
}
</script>

<template>
  <header class="cabecera">
    <div class="cabecera__interior">
      <RouterLink to="/" class="marca">FotoGest <span>Pro</span></RouterLink>

      <button
        class="cabecera__menu-boton"
        type="button"
        :aria-expanded="menuAbierto"
        aria-controls="menu-principal"
        @click="menuAbierto = !menuAbierto"
      >
        <span class="visualmente-oculto">Abrir menú</span>
        <span aria-hidden="true">☰</span>
      </button>

      <nav id="menu-principal" class="nav" :class="{ 'nav--abierto': menuAbierto }" aria-label="Principal">
        <RouterLink to="/">Servicios</RouterLink>

        <template v-if="auth.autenticado.value && !auth.esAdmin.value">
          <RouterLink to="/mis-sesiones">Mis sesiones</RouterLink>
          <RouterLink to="/sesiones/nueva">Solicitar sesión</RouterLink>
        </template>

        <template v-if="auth.esAdmin.value">
          <RouterLink to="/admin">Panel de sesiones</RouterLink>
          <RouterLink to="/admin/servicios">Catálogo</RouterLink>
        </template>

        <template v-if="auth.autenticado.value">
          <span class="nav__usuario">Hola, {{ auth.nombre.value }}</span>
          <button type="button" class="boton boton--secundario boton--pequeno" :disabled="saliendo" @click="cerrarSesion">
            {{ saliendo ? 'Saliendo…' : 'Cerrar sesión' }}
          </button>
        </template>
        <template v-else>
          <RouterLink to="/login">Iniciar sesión</RouterLink>
          <RouterLink to="/registro" class="boton boton--pequeno">Crear cuenta</RouterLink>
        </template>
      </nav>
    </div>
  </header>
</template>
