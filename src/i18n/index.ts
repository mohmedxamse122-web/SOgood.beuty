import { useAppStore } from '../store';
import { Dict, dictionaries, Lang } from './dictionaries';

/** Default language for V1 — Somali. FR / EN / AR are ready to switch later. */
export const DEFAULT_LANG: Lang = 'so';

export function useT(): Dict {
  const lang = useAppStore((s) => s.settings.language);
  return dictionaries[lang] ?? dictionaries[DEFAULT_LANG];
}

export function useLang(): Lang {
  return useAppStore((s) => s.settings.language);
}
