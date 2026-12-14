function resolveApiBaseUrl() {
  const configured =
    import.meta.env.VITE_API_BASE_URL || import.meta.env.VITE_API_URL || '/api/v1';
  const trimmed = String(configured).trim().replace(/\/+$/, '');

  if (!trimmed || trimmed === '/api/v1') {
    return '/api/v1';
  }

  if (trimmed.endsWith('/api/v1')) {
    return trimmed;
  }

  return `${trimmed}/api/v1`;
}

export const appConfig = {
  appName: 'CARPE DIEM',
  apiBaseUrl: resolveApiBaseUrl(),
};
