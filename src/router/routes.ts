import type { RouteRecordRaw } from 'vue-router';

const routes: RouteRecordRaw[] = [
  {
    path: '/',
    component: () => import('layouts/MainLayout.vue'),
    meta: { requiresAuth: true },
    children: [
      { path: '', component: () => import('pages/IndexPage.vue') },
      { path: 'bills', component: () => import('pages/BillsPage.vue') },
    ],
  },
  {
    path: '/login',
    component: () => import('pages/login-page.vue'),
  },
  {
    path: '/register',
    component: () => import('pages/register-page.vue'),
  },
  {
    path: '/onboarding',
    component: () => import('pages/onboarding-page.vue'),
    meta: { requiresAuth: true },
  },

  // Always leave this as last one,
  // but you can also remove it
  {
    path: '/:catchAll(.*)*',
    component: () => import('pages/ErrorNotFound.vue'),
  },
];

export default routes;
