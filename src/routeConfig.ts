export const legacyRouteRedirects = [
  { path: '/sign-in', destination: '/login' },
  { path: '/signin', destination: '/login' },
  { path: '/dashboard', destination: '/account' },
  { path: '/vendor/dashboard', destination: '/vendor' },
  { path: '/agent/dashboard', destination: '/agent' },
  { path: '/property-agent', destination: '/agent' },
  { path: '/property-agent/dashboard', destination: '/agent' },
] as const
