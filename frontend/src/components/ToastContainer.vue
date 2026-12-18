<script setup lang="ts">
import { cerrarToast, toasts } from '../stores/toast'

const ICONO = { exito: '✓', error: '!', info: 'i' } as const
</script>

<template>
  <div class="toasts" aria-live="polite" aria-atomic="false">
    <TransitionGroup name="toast">
      <div
        v-for="t in toasts"
        :key="t.id"
        class="toast"
        :class="`toast--${t.tipo}`"
        :role="t.tipo === 'error' ? 'alert' : 'status'"
      >
        <span class="toast__icono" aria-hidden="true">{{ ICONO[t.tipo] }}</span>
        <p class="toast__mensaje">{{ t.mensaje }}</p>
        <button type="button" class="toast__cerrar" aria-label="Cerrar notificación" @click="cerrarToast(t.id)">×</button>
      </div>
    </TransitionGroup>
  </div>
</template>
