import { ConfigProvider } from 'antd';
import ptBR from 'antd/locale/pt_BR';
import { type ReactNode, useCallback, useEffect, useLayoutEffect, useMemo, useState } from 'react';

import { readThemeMode, resolveTheme, saveThemeMode, THEME_ATTRIBUTE, ThemeModeContext, type ThemeMode } from '@/core/theme/themeMode';
import { antdLightTheme, antdTheme, REDUCED_MOTION } from '@/theme';

const DARK_QUERY = '(prefers-color-scheme: dark)';

function matches(query: string): boolean {
  return typeof window !== 'undefined' && typeof window.matchMedia === 'function' && window.matchMedia(query).matches;
}

/** Follows a media query live (the system theme, "reduce motion"). */
function useMediaQuery(query: string): boolean {
  const [value, setValue] = useState(() => matches(query));
  useEffect(() => {
    if (typeof window.matchMedia !== 'function') return undefined;
    const list = window.matchMedia(query);
    const onChange = (event: MediaQueryListEvent) => setValue(event.matches);
    list.addEventListener('change', onChange);
    return () => list.removeEventListener('change', onChange);
  }, [query]);
  return value;
}

/**
 * Applies the chosen appearance: the CSS variables of the screens follow the `data-theme`
 * attribute of <html> (see GlobalStyle) and Ant Design gets the matching theme.
 */
export function ThemeModeProvider({ children }: { children: ReactNode }) {
  const [mode, setModeState] = useState<ThemeMode>(readThemeMode);
  // "Sistema" acompanha a troca de tema do aparelho sem recarregar a página
  const prefersDark = useMediaQuery(DARK_QUERY);
  const reducedMotion = useMediaQuery(REDUCED_MOTION);

  const resolved = resolveTheme(mode, prefersDark);
  // "reduzir movimento": menus e janelas do Ant Design aparecem sem zoom nem deslize
  const antdConfig = useMemo(() => {
    const base = resolved === 'dark' ? antdTheme : antdLightTheme;
    return reducedMotion ? { ...base, token: { ...base.token, motion: false } } : base;
  }, [resolved, reducedMotion]);

  // antes de pintar a tela: evita um quadro com o esquema errado
  useLayoutEffect(() => {
    document.documentElement.setAttribute(THEME_ATTRIBUTE, resolved);
  }, [resolved]);

  const setMode = useCallback((next: ThemeMode) => {
    setModeState(next);
    saveThemeMode(next);
  }, []);

  const value = useMemo(() => ({ mode, resolved, setMode }), [mode, resolved, setMode]);

  return (
    <ThemeModeContext.Provider value={value}>
      <ConfigProvider theme={antdConfig} locale={ptBR}>
        {children}
      </ConfigProvider>
    </ThemeModeContext.Provider>
  );
}
