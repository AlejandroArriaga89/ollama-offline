import { useEffect } from 'react';
import { X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useSettingsStore, defaultOptions } from '../store/settingsStore';
import type { OllamaOptions } from '../hooks/useOllama';

interface SettingsPanelProps {
  open: boolean;
  onClose: () => void;
}

interface SliderConfig<K extends keyof OllamaOptions> {
  key: K;
  label: string;
  description: string;
  min: number;
  max: number;
  step: number;
  formatValue: (value: OllamaOptions[K]) => string;
}

const sliders: SliderConfig<keyof OllamaOptions>[] = [
  {
    key: 'temperature',
    label: 'Temperatura',
    description: 'Aleatoriedad de las respuestas.',
    min: 0,
    max: 2,
    step: 0.1,
    formatValue: (v) => Number(v).toFixed(1),
  },
  {
    key: 'num_ctx',
    label: 'Contexto',
    description: 'Tamaño de la ventana de contexto.',
    min: 512,
    max: 131072,
    step: 512,
    formatValue: (v) => String(v),
  },
  {
    key: 'top_p',
    label: 'Top P',
    description: 'Filtra tokens de baja probabilidad.',
    min: 0,
    max: 1,
    step: 0.05,
    formatValue: (v) => Number(v).toFixed(2),
  },
  {
    key: 'top_k',
    label: 'Top K',
    description: 'Tokens más probables.',
    min: 1,
    max: 100,
    step: 1,
    formatValue: (v) => String(v),
  },
  {
    key: 'num_predict',
    label: 'Máx. tokens',
    description: '-1 = sin límite.',
    min: -1,
    max: 16384,
    step: 256,
    formatValue: (v) => (Number(v) === -1 ? 'Sin límite' : String(v)),
  },
  {
    key: 'seed',
    label: 'Semilla',
    description: '0 = aleatorio.',
    min: 0,
    max: 2147483647,
    step: 1,
    formatValue: (v) => (Number(v) === 0 ? 'Aleatorio' : String(v)),
  },
];

export function SettingsPanel({ open, onClose }: SettingsPanelProps) {
  const { options, updateSetting, resetSettings } = useSettingsStore();

  useEffect(() => {
    if (!open) return;
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, [open, onClose]);

  const handleReset = () => {
    resetSettings();
  };

  const isModified = Object.keys(defaultOptions).some(
    (key) => options[key as keyof OllamaOptions] !== defaultOptions[key as keyof OllamaOptions]
  );

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-50 flex justify-end"
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-black/30 dark:bg-black/60 backdrop-blur-sm"
            onClick={onClose}
          />

          {/* Panel */}
          <motion.div
            initial={{ x: '100%', opacity: 0.5 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: '100%', opacity: 0.5 }}
            transition={{ type: 'spring', damping: 30, stiffness: 300 }}
            className="relative w-80 max-w-[85vw] h-full glass-sidebar border-l border-black/5 dark:border-white/5 shadow-2xl dark:shadow-black/50 flex flex-col"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-5 py-4 border-b border-black/5 dark:border-white/5">
              <h2 className="text-[17px] font-semibold text-gray-900 dark:text-white">Ajustes</h2>
              <motion.button
                whileTap={{ scale: 0.9 }}
                onClick={onClose}
                className="text-gray-500 dark:text-[#98989d] hover:text-gray-900 dark:hover:text-white transition-colors p-2 rounded-xl hover:bg-gray-100 dark:hover:bg-[#2c2c2e]"
              >
                <X className="w-5 h-5" />
              </motion.button>
            </div>

            {/* Sliders */}
            <div className="flex-1 overflow-y-auto px-5 py-4 space-y-6">
              {sliders.map(({ key, label, description, min, max, step, formatValue }) => (
                <div key={key} className="space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="text-[15px] font-medium text-gray-900 dark:text-white">{label}</label>
                    <span className="text-[15px] font-semibold text-ios-blue tabular-nums">
                      {formatValue(options[key])}
                    </span>
                  </div>
                  <p className="text-[13px] text-gray-500 dark:text-[#98989d]">{description}</p>
                  <input
                    type="range"
                    min={min}
                    max={max}
                    step={step}
                    value={Number(options[key])}
                    onChange={(e) => {
                      const val = Number(e.target.value);
                      updateSetting(key, val as OllamaOptions[typeof key]);
                    }}
                    className="w-full h-2 bg-gray-200 dark:bg-[#2c2c2e] rounded-full appearance-none cursor-pointer accent-ios-blue [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-5 [&::-webkit-slider-thumb]:h-5 [&::-webkit-slider-thumb]:bg-white [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:shadow-lg"
                  />
                </div>
              ))}
            </div>

            {/* Footer */}
            <div className="px-5 py-4 border-t border-black/5 dark:border-white/5">
              <AnimatePresence>
                {isModified && (
                  <motion.button
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 10 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={handleReset}
                    className="w-full text-[15px] text-gray-500 dark:text-[#98989d] hover:text-gray-900 dark:hover:text-white transition-colors py-3 rounded-xl hover:bg-gray-100 dark:hover:bg-[#2c2c2e]"
                  >
                    Restablecer valores
                  </motion.button>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
