const defaultApiUrl = 'http://127.0.0.1:8000/api';

export const appEnv = {
  appName: import.meta.env.VITE_APP_NAME ?? 'Loreva',
  appTagline:
    import.meta.env.VITE_APP_TAGLINE ?? 'Loreva — Where knowledge lives.',
  appDescription:
    import.meta.env.VITE_APP_DESCRIPTION ??
    'Loreva is a modern knowledge-sharing platform where people can discover, write, publish, and preserve articles on topics they care about.',
  apiUrl: (import.meta.env.VITE_API_URL ?? defaultApiUrl).replace(/\/$/, ''),
  isDevelopment: import.meta.env.DEV,
};
