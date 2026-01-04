export function getPublicAppBaseUrl(): string {
  const envUrl = import.meta.env.VITE_PUBLIC_APP_URL;
  const envMode = import.meta.env.MODE ?? '';

  if (envUrl && envUrl.trim().length > 0) {
    return envUrl.trim().replace(/\/+$/, '');
  }

  if (envMode === 'development' && typeof window !== 'undefined' && window.location?.origin) {
    return window.location.origin.replace(/\/+$/, '');
  }

  throw new Error('VITE_PUBLIC_APP_URL is required in production');
}
