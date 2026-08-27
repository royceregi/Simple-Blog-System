export type ThemeMode = 'light' | 'dark' | 'system';

const THEME_KEY = 'sbs_theme';

export function getStoredTheme(): ThemeMode | null {
  const value = localStorage.getItem(THEME_KEY);

  if (value === 'light' || value === 'dark' || value === 'system') {
    return value;
  }

  return null;
}

export function setStoredTheme(theme: ThemeMode) {
  localStorage.setItem(THEME_KEY, theme);
}

export function resolveTheme(theme: ThemeMode): 'light' | 'dark' {
  if (theme === 'system') {
    return window.matchMedia('(prefers-color-scheme: dark)').matches
      ? 'dark'
      : 'light';
  }

  return theme;
}

export function applyThemeClass(theme: ThemeMode) {
  const resolved = resolveTheme(theme);
  document.documentElement.classList.toggle('dark', resolved === 'dark');

  const themeColor = document.querySelector('meta[name="theme-color"]');
  if (themeColor) {
    themeColor.setAttribute(
      'content',
      resolved === 'dark' ? '#0D0D0F' : '#FAFAF7'
    );
  }
}
