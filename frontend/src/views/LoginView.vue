<script setup lang="ts">
import { reactive, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { auth } from '../stores/auth'
import { toast } from '../stores/toast'
import { interpretarError } from '../utils/errores'
import BotonCarga from '../components/BotonCarga.vue'

const route = useRoute()
const router = useRouter()

const form = reactive({ email: '', password: '' })
const errores = ref<Record<string, string>>({})
const errorGeneral = ref('')
const enviando = ref(false)
const sesionCaducada = route.query.expired === 'true'

async function enviar() {
  enviando.value = true
  errores.value = {}
  errorGeneral.value = ''
  try {
    await auth.login(form.email, form.password)
    toast.exito(`Bienvenida/o, ${auth.nombre.value}.`)
    const destino = typeof route.query.redirect === 'string' ? route.query.redirect : null
    router.push(destino ?? (auth.esAdmin.value ? '/admin' : '/mis-sesiones'))
  } catch (e) {
    const err = interpretarError(e)
    errores.value = err.campos
    errorGeneral.value = err.mensaje
  } finally {
    enviando.value = false
  }
}
</script>

<template>
  <section class="panel-form">
    <h1>Iniciar sesión</h1>

    <p v-if="sesionCaducada" class="aviso aviso--info" role="status">
      Tu sesión ha caducado. Vuelve a iniciar sesión para continuar.
    </p>
    <p v-if="errorGeneral" class="aviso aviso--error" role="alert">{{ errorGeneral }}</p>

    <form novalidate @submit.prevent="enviar">
      <div class="campo">
        <label for="email">Email</label>
        <input id="email" v-model.trim="form.email" type="email" autocomplete="email" required
          :aria-invalid="!!errores.email" :aria-describedby="errores.email ? 'error-email' : undefined" />
        <p v-if="errores.email" id="error-email" class="campo__error">{{ errores.email }}</p>
      </div>

      <div class="campo">
        <label for="password">Contraseña</label>
        <input id="password" v-model="form.password" type="password" autocomplete="current-password" required
          :aria-invalid="!!errores.password" :aria-describedby="errores.password ? 'error-password' : undefined" />
        <p v-if="errores.password" id="error-password" class="campo__error">{{ errores.password }}</p>
      </div>

      <BotonCarga tipo="submit" :cargando="enviando" texto-cargando="Entrando…" class="boton--bloque">Entrar</BotonCarga>
    </form>

    <p class="panel-form__pie">¿No tienes cuenta? <RouterLink to="/registro">Créala aquí</RouterLink></p>
  </section>
</template>
