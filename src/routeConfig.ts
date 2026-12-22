export const legacyRouteRedirects = [
  { path: '/dashboard', destination: '/account' },
  { path: '/vendor/dashboard', destination: '/vendor' },
  { path: '/agent/dashboard', destination: '/agent' },
  { path: '/property-agent', destination: '/agent' },
  { path: '/property-agent/dashboard', destination: '/agent' },
] as const
