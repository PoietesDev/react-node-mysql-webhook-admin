export const API_ENDPOINTS = {
  auth: {
    register: '/auth/register',
    login: '/auth/login',
    refresh: '/auth/refresh',
    logout: '/auth/logout',
    me: '/auth/me'
  },
  transactions: {
    list: '/transactions',
    create: '/transactions'
  },
  webhooks: {
    paymentCallback: '/webhooks/payment-callback'
  }
} as const;