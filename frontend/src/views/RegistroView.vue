<script setup lang="ts">
import { reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { auth } from '../stores/auth'
import { toast } from '../stores/toast'
import { interpretarError } from '../utils/errores'
import BotonCarga from '../components/BotonCarga.vue'

const router = useRouter()
const form = reactive({ nombre: '', apellidos: '', telefono: '', email: '', password: '', password_confirmation: '' })
const errores = ref<Record<string, string>>({})
const errorGeneral = ref('')
const enviando = ref(false)

const campos = [
  { id: 'nombre', etiqueta: 'Nombre', tipo: 'text', auto: 'given-name' },
  { id: 'apellidos', etiqueta: 'Apellidos', tipo: 'text', auto: 'family-name' },
  { id: 'telefono', etiqueta: 'Teléfono (opcional)', tipo: 'tel', auto: 'tel' },
  { id: 'email', etiqueta: 'Email', tipo: 'email', auto: 'email' },
  { id: 'password', etiqueta: 'Contraseña (mínimo 8 caracteres)', tipo: 'password', auto: 'new-password' },
  { id: 'password_confirmation', etiqueta: 'Repite la contraseña', tipo: 'password', auto: 'new-password' },
] as const

async function enviar() {
  enviando.value = true
  errores.value = {}
  errorGeneral.value = ''
  try {
    await auth.registro({ ...form, telefono: form.telefono || undefined })
    toast.exito('Cuenta creada. ¡Ya puedes solicitar tu sesión!')
    router.push('/sesiones/nueva')
  } catch (e) {
    const err = interpretarError(e)
    errores.value = err.campos
    if (Object.keys(err.campos).length === 0) errorGeneral.value = err.mensaje
    else toast.error('Revisa los campos marcados en el formulario.')
  } finally {
    enviando.value = false
  }
}
</script>

<template>
  <section class="panel-form">
    <h1>Crear cuenta</h1>
    <p v-if="errorGeneral" class="aviso aviso--error" role="alert">{{ errorGeneral }}</p>

    <form novalidate @submit.prevent="enviar">
      <div v-for="c in campos" :key="c.id" class="campo">
        <label :for="c.id">{{ c.etiqueta }}</label>
        <input :id="c.id" v-model.trim="form[c.id]" :type="c.tipo" :autocomplete="c.auto"
          :aria-invalid="!!errores[c.id]" :aria-describedby="errores[c.id] ? `error-${c.id}` : undefined" />
        <p v-if="errores[c.id]" :id="`error-${c.id}`" class="campo__error">{{ errores[c.id] }}</p>
      </div>

      <BotonCarga tipo="submit" :cargando="enviando" texto-cargando="Creando cuenta…" class="boton--bloque">Crear cuenta</BotonCarga>
    </form>

    <p class="panel-form__pie">¿Ya tienes cuenta? <RouterLink to="/login">Inicia sesión</RouterLink></p>
  </section>
</template>
