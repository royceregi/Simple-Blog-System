const defaultApiUrl = "http://127.0.0.1:8000/api";

export const appEnv = {
  appName: import.meta.env.VITE_APP_NAME ?? "Simple Blog System",
  apiUrl: (import.meta.env.VITE_API_URL ?? defaultApiUrl).replace(/\/$/, ""),
  isDevelopment: import.meta.env.DEV,
};
