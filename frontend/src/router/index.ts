import { createRouter, createWebHistory } from 'vue-router'
import { auth } from '../stores/auth'

declare module 'vue-router' {
  interface RouteMeta {
    publica?: boolean
    soloInvitados?: boolean
    rol?: 'admin' | 'cliente'
    titulo?: string
  }
}

const router = createRouter({
  history: createWebHistory(),
  scrollBehavior: () => ({ top: 0 }),
  routes: [
    // ---- Públicas ----
    { path: '/', name: 'catalogo', component: () => import('../views/CatalogoView.vue'), meta: { publica: true, titulo: 'Servicios' } },
    { path: '/login', name: 'login', component: () => import('../views/LoginView.vue'), meta: { publica: true, soloInvitados: true, titulo: 'Iniciar sesión' } },
    { path: '/registro', name: 'registro', component: () => import('../views/RegistroView.vue'), meta: { publica: true, soloInvitados: true, titulo: 'Crear cuenta' } },

    // ---- Privadas de cliente ----
    { path: '/mis-sesiones', name: 'mis-sesiones', component: () => import('../views/MisSesionesView.vue'), meta: { rol: 'cliente', titulo: 'Mis sesiones' } },
    { path: '/sesiones/nueva', name: 'sesion-nueva', component: () => import('../views/SesionFormView.vue'), meta: { rol: 'cliente', titulo: 'Solicitar sesión' } },
    { path: '/sesiones/:id/editar', name: 'sesion-editar', component: () => import('../views/SesionFormView.vue'), meta: { rol: 'cliente', titulo: 'Modificar solicitud' } },

    // ---- Privada compartida (cliente propietario o admin) ----
    { path: '/sesiones/:id', name: 'sesion-detalle', component: () => import('../views/SesionDetalleView.vue'), meta: { titulo: 'Detalle de la sesión' } },

    // ---- Administración ----
    { path: '/admin', name: 'admin', component: () => import('../views/admin/AdminSesionesView.vue'), meta: { rol: 'admin', titulo: 'Panel de sesiones' } },
    { path: '/admin/servicios', name: 'admin-servicios', component: () => import('../views/admin/AdminServiciosView.vue'), meta: { rol: 'admin', titulo: 'Catálogo de servicios' } },

    // ---- Errores ----
    { path: '/403', name: 'prohibido', component: () => import('../views/ProhibidoView.vue'), meta: { publica: true, titulo: 'Acceso denegado' } },
    { path: '/:pathMatch(.*)*', name: 'no-encontrado', component: () => import('../views/NoEncontradoView.vue'), meta: { publica: true, titulo: 'Página no encontrada' } },
  ],
})

/** Guard de navegación: protege las rutas privadas y las de administración según el rol */
router.beforeEach(async (to) => {
  await auth.inicializar()
  const usuario = auth.usuario.value

  if (to.meta.soloInvitados && usuario) {
    return usuario.rol === 'admin' ? { name: 'admin' } : { name: 'mis-sesiones' }
  }

  if (!to.meta.publica && !usuario) {
    return { name: 'login', query: { redirect: to.fullPath } }
  }

  if (to.meta.rol && usuario && to.meta.rol !== usuario.rol) {
    return { name: 'prohibido' }
  }
})

router.afterEach((to) => {
  document.title = to.meta.titulo ? `${to.meta.titulo} · FotoGest Pro` : 'FotoGest Pro'
})

export default router
