import { create } from 'zustand';
import type { OllamaOptions } from '../hooks/useOllama';

export type Theme = 'dark' | 'light';

interface SettingsState {
  options: OllamaOptions;
  selectedModel: string;
  theme: Theme;
  updateSetting: <K extends keyof OllamaOptions>(key: K, value: OllamaOptions[K]) => void;
  resetSettings: () => void;
  setSelectedModel: (model: string) => void;
  setTheme: (theme: Theme) => void;
  toggleTheme: () => void;
}

const STORAGE_KEY = 'ollama-offline-settings';

export const defaultOptions: OllamaOptions = {
  temperature: 0.8,
  num_ctx: 65536,
  top_p: 0.95,
  top_k: 64,
  num_predict: -1,
  seed: 0,
};

function loadFromStorage(): { options: OllamaOptions; selectedModel: string; theme: Theme } {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        options: { ...defaultOptions, ...parsed.options },
        selectedModel: parsed.selectedModel || '',
        theme: parsed.theme || 'dark',
      };
    }
  } catch { /* ignore */ }
  return { options: { ...defaultOptions }, selectedModel: '', theme: 'dark' };
}

export const useSettingsStore = create<SettingsState>((set, get) => {
  const saved = loadFromStorage();

  const persist = (partial: Partial<SettingsState>) => {
    const next = { ...get(), ...partial };
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        options: next.options,
        selectedModel: next.selectedModel,
        theme: next.theme,
      }));
    } catch { /* ignore */ }
    set(partial);
  };

  return {
    options: saved.options,
    selectedModel: saved.selectedModel,
    theme: saved.theme,

    updateSetting: (key, value) => {
      persist({ options: { ...get().options, [key]: value } });
    },

    resetSettings: () => {
      persist({ options: { ...defaultOptions } });
    },

    setSelectedModel: (model) => {
      persist({ selectedModel: model });
    },

    setTheme: (theme) => {
      persist({ theme });
    },

    toggleTheme: () => {
      const next = get().theme === 'dark' ? 'light' : 'dark';
      persist({ theme: next });
    },
  };
});
