<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue'
import { catalogoService } from '../../services/catalogoService'
import { toast } from '../../stores/toast'
import type { Servicio } from '../../types'
import { interpretarError } from '../../utils/errores'
import { formatearDuracion, formatearEuros } from '../../utils/formato'
import BotonCarga from '../../components/BotonCarga.vue'
import ErrorCarga from '../../components/ErrorCarga.vue'

const servicios = ref<Servicio[]>([])
const cargando = ref(true)
const error = ref('')
const creando = ref(false)
const cambiando = ref<number | null>(null)
const errores = ref<Record<string, string>>({})
const form = reactive({ nombre: '', descripcion: '', precio_base: '', duracion_minutos: '' })

async function cargar() {
  cargando.value = true
  error.value = ''
  try {
    servicios.value = await catalogoService.listarAdmin()
  } catch (e) {
    error.value = interpretarError(e).mensaje
  } finally {
    cargando.value = false
  }
}

async function crear() {
  creando.value = true
  errores.value = {}
  try {
    const nuevo = await catalogoService.crear({
      nombre: form.nombre,
      descripcion: form.descripcion,
      precio_base: Number(form.precio_base === '' ? NaN : form.precio_base),
      duracion_minutos: Number(form.duracion_minutos === '' ? NaN : form.duracion_minutos),
    })
    servicios.value = [...servicios.value, nuevo].sort((a, b) => a.nombre.localeCompare(b.nombre))
    Object.assign(form, { nombre: '', descripcion: '', precio_base: '', duracion_minutos: '' })
    toast.exito(`Servicio «${nuevo.nombre}» creado.`)
  } catch (e) {
    const err = interpretarError(e)
    errores.value = err.campos
    toast.error(Object.keys(err.campos).length ? 'Revisa los campos marcados.' : err.mensaje)
  } finally {
    creando.value = false
  }
}

async function alternarDisponible(s: Servicio) {
  cambiando.value = s.id
  try {
    const actualizado = await catalogoService.actualizar(s.id, { disponible: !s.disponible })
    servicios.value = servicios.value.map((x) => (x.id === s.id ? actualizado : x))
    toast.exito(actualizado.disponible ? `«${s.nombre}» vuelve a estar en el catálogo.` : `«${s.nombre}» se ha retirado del catálogo.`)
  } catch (e) {
    toast.error(interpretarError(e).mensaje)
  } finally {
    cambiando.value = null
  }
}

onMounted(cargar)
</script>

<template>
  <div class="cabecera-pagina"><h1>Catálogo de servicios</h1></div>

  <div class="detalle">
    <section class="bloque" aria-labelledby="t-nuevo">
      <h2 id="t-nuevo">Nuevo servicio</h2>
      <form novalidate @submit.prevent="crear">
        <div class="campo">
          <label for="nombre">Nombre</label>
          <input id="nombre" v-model.trim="form.nombre" type="text" maxlength="100"
            :aria-invalid="!!errores.nombre" :aria-describedby="errores.nombre ? 'error-nombre' : undefined" />
          <p v-if="errores.nombre" id="error-nombre" class="campo__error">{{ errores.nombre }}</p>
        </div>
        <div class="campo">
          <label for="descripcion">Descripción</label>
          <textarea id="descripcion" v-model.trim="form.descripcion" rows="2"
            :aria-invalid="!!errores.descripcion" :aria-describedby="errores.descripcion ? 'error-descripcion' : undefined"></textarea>
          <p v-if="errores.descripcion" id="error-descripcion" class="campo__error">{{ errores.descripcion }}</p>
        </div>
        <div class="campos-linea">
          <div class="campo">
            <label for="precio">Precio base (€)</label>
            <input id="precio" v-model="form.precio_base" type="number" step="0.01" inputmode="decimal"
              :aria-invalid="!!errores.precio_base" :aria-describedby="errores.precio_base ? 'error-precio' : undefined" />
            <p v-if="errores.precio_base" id="error-precio" class="campo__error">{{ errores.precio_base }}</p>
          </div>
          <div class="campo">
            <label for="duracion">Duración (min)</label>
            <input id="duracion" v-model="form.duracion_minutos" type="number" step="1" inputmode="numeric"
              :aria-invalid="!!errores.duracion_minutos" :aria-describedby="errores.duracion_minutos ? 'error-duracion' : undefined" />
            <p v-if="errores.duracion_minutos" id="error-duracion" class="campo__error">{{ errores.duracion_minutos }}</p>
          </div>
        </div>
        <BotonCarga tipo="submit" :cargando="creando" texto-cargando="Creando…">Crear servicio</BotonCarga>
      </form>
    </section>

    <section class="bloque" aria-labelledby="t-lista">
      <h2 id="t-lista">Servicios</h2>
      <ErrorCarga v-if="error" :mensaje="error" @reintentar="cargar" />
      <div v-else class="tabla-contenedor">
        <table class="tabla">
          <caption class="visualmente-oculto">Catálogo completo de servicios</caption>
          <thead><tr><th scope="col">Servicio</th><th scope="col">Duración</th><th scope="col" class="num">Precio</th><th scope="col">Catálogo</th></tr></thead>
          <tbody v-if="cargando">
            <tr v-for="n in 6" :key="n" aria-hidden="true"><td v-for="c in 4" :key="c"><div class="skeleton skeleton--linea"></div></td></tr>
          </tbody>
          <tbody v-else>
            <tr v-for="s in servicios" :key="s.id" :class="{ 'fila--inactiva': !s.disponible }">
              <td>{{ s.nombre }}</td>
              <td>{{ formatearDuracion(s.duracion_minutos) }}</td>
              <td class="num">{{ formatearEuros(s.precio_base) }}</td>
              <td>
                <BotonCarga variante="secundario" class="boton--pequeno" :cargando="cambiando === s.id" texto-cargando="…"
                  :aria-label="s.disponible ? `Retirar ${s.nombre} del catálogo` : `Publicar ${s.nombre} en el catálogo`"
                  @click="alternarDisponible(s)">
                  {{ s.disponible ? 'Visible' : 'Oculto' }}
                </BotonCarga>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>
  </div>
</template>
