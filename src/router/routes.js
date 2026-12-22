const routes = [
  {
    path: '/',
    component: () => import('@/layouts/MainLayout.vue'),
    children: [
      {
        path: '',
        name: 'home',
        component: () => import('@/pages/IndexPage.vue'),
        meta: { requiresAuth: true },
      },
      {
        path: 'about',
        name: 'about',
        component: () => import('@/pages/AboutPage.vue'),
        meta: { requiresAuth: true },
      },
      {
        path: 'login',
        name: 'login',
        component: () => import('@/pages/LoginPage.vue'),
      },
      {
        path: 'products',
        name: 'products',
        component: () => import('@/pages/ProductsPage.vue'),
        meta: { requiresAuth: true },
      },
      {
        path: 'products/:id',
        name: 'product',
        component: () => import('@/pages/ProductPage.vue'),
        meta: { requiresAuth: true },
      },
      {
        path: 'high-protein',
        name: 'highProtein',
        component: () => import('@/pages/HighProteinPage.vue'),
        meta: { requiresAuth: true },
      },
      {
        path: 'low-calorie',
        name: 'lowCalorie',
        component: () => import('@/pages/LowCaloriePage.vue'),
        meta: { requiresAuth: true },
      },
    ],
  },
  { path: '/:catchAll(.*)*', component: () => import('@/pages/ErrorNotFound.vue') },
]

export default routes