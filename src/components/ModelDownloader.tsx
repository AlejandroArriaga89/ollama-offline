import { useState, useEffect, useCallback } from 'react';
import { X, Download, CheckCircle, AlertCircle, Search } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useOllama } from '../hooks/useOllama';
import type { AvailableModel } from '../hooks/useOllama';

interface ModelDownloaderProps {
  open: boolean;
  onClose: () => void;
  onModelDownloaded: () => void;
}

// Componente de barra de progreso circular
function CircularProgress({ progress, size = 40, strokeWidth = 3 }: { progress: number; size?: number; strokeWidth?: number }) {
  const radius = (size - strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;
  const offset = circumference - (progress / 100) * circumference;

  return (
    <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }}>
      {/* Fondo del círculo */}
      <svg className="transform -rotate-90" width={size} height={size}>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="currentColor"
          className="text-gray-200 dark:text-[#2c2c2e]"
          strokeWidth={strokeWidth}
        />
        {/* Progreso */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="#007AFF"
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          className="transition-all duration-300 ease-out"
        />
      </svg>
      {/* Texto de porcentaje */}
      <span className="absolute text-[10px] font-semibold text-gray-900 dark:text-white tabular-nums">
        {Math.round(progress)}%
      </span>
    </div>
  );
}

export function ModelDownloader({ open, onClose, onModelDownloaded }: ModelDownloaderProps) {
  const { listAvailableModels, downloadModel } = useOllama();
  const [availableModels, setAvailableModels] = useState<AvailableModel[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [downloadingModel, setDownloadingModel] = useState<string | null>(null);
  const [downloadProgress, setDownloadProgress] = useState<number>(0);
  const [downloadError, setDownloadError] = useState<string | null>(null);
  const [downloadSuccess, setDownloadSuccess] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (!open) return;
    setIsLoading(true);
    listAvailableModels().then((models) => {
      setAvailableModels(models);
      setIsLoading(false);
    });
  }, [open, listAvailableModels]);

  // Resetear estados al cerrar
  useEffect(() => {
    if (!open) {
      setSearchQuery('');
      setDownloadingModel(null);
      setDownloadProgress(0);
      setDownloadError(null);
      setDownloadSuccess(null);
    }
  }, [open]);

  // Cerrar con Escape
  useEffect(() => {
    if (!open) return;
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, [open, onClose]);

  const handleDownload = useCallback(async (model: AvailableModel) => {
    if (downloadingModel) return; // Solo una descarga a la vez

    setDownloadingModel(model.name);
    setDownloadProgress(0);
    setDownloadError(null);
    setDownloadSuccess(null);

    try {
      await downloadModel(model.name, (progress) => {
        setDownloadProgress(progress);
      });
      setDownloadSuccess(model.name);
      setTimeout(() => {
        onModelDownloaded();
      }, 1500);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Error desconocido';
      setDownloadError(msg);
    } finally {
      setDownloadingModel(null);
      setDownloadProgress(0);
    }
  }, [downloadingModel, downloadModel, onModelDownloaded]);

  const filteredModels = availableModels.filter((model) =>
    model.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    model.description.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-black/30 dark:bg-black/70 backdrop-blur-sm"
            onClick={onClose}
          />

          {/* Modal */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 10 }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            className="relative w-full max-w-lg max-h-[80vh] glass-panel border border-black/5 dark:border-[#3a3a3c] rounded-2xl shadow-2xl flex flex-col"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-5 py-4 border-b border-black/5 dark:border-white/5 shrink-0">
              <div>
                <h2 className="text-[17px] font-semibold text-gray-900 dark:text-white">Descargar Modelos</h2>
                <p className="text-[13px] text-gray-500 dark:text-[#98989d] mt-0.5">
                  {availableModels.length} modelos disponibles
                </p>
              </div>
              <motion.button
                whileTap={{ scale: 0.9 }}
                onClick={onClose}
                className="text-gray-500 dark:text-[#98989d] hover:text-gray-900 dark:hover:text-white transition-colors p-2 rounded-xl hover:bg-gray-100 dark:hover:bg-[#2c2c2e]"
              >
                <X className="w-5 h-5" />
              </motion.button>
            </div>

            {/* Search */}
            <div className="px-5 py-3 shrink-0">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 dark:text-[#98989d]" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Buscar modelos..."
                  className="w-full glass-input rounded-xl pl-10 pr-4 py-2.5 text-[15px] text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-[#98989d] focus:outline-none transition-all"
                />
              </div>
            </div>

            {/* Mensajes de estado */}
            <AnimatePresence>
              {downloadSuccess && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="mx-5 mb-3 shrink-0 overflow-hidden"
                >
                  <div className="flex items-center gap-2 px-4 py-3 bg-green-500/10 border border-green-500/20 rounded-xl">
                    <CheckCircle className="w-4 h-4 text-green-500 dark:text-green-400 shrink-0" />
                    <span className="text-[14px] text-green-600 dark:text-green-400">
                      ¡{downloadSuccess} descargado exitosamente!
                    </span>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <AnimatePresence>
              {downloadError && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="mx-5 mb-3 shrink-0 overflow-hidden"
                >
                  <div className="flex items-center gap-2 px-4 py-3 bg-red-500/10 border border-red-500/20 rounded-xl">
                    <AlertCircle className="w-4 h-4 text-red-500 dark:text-red-400 shrink-0" />
                    <span className="text-[14px] text-red-500 dark:text-red-400">{downloadError}</span>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Lista de modelos */}
            <div className="flex-1 overflow-y-auto px-5 pb-4">
              {isLoading ? (
                <div className="flex items-center justify-center py-12">
                  <div className="w-8 h-8 border-2 border-ios-blue border-t-transparent rounded-full animate-spin" />
                </div>
              ) : filteredModels.length === 0 ? (
                <div className="text-center py-12 text-gray-400 dark:text-[#98989d]">
                  <p className="text-[15px]">No se encontraron modelos</p>
                </div>
              ) : (
                <div className="space-y-2">
                  {filteredModels.map((model) => (
                    <motion.div
                      key={model.name}
                      whileHover={{ scale: 1.01 }}
                      className="flex items-center gap-3 px-4 py-3 bg-white/50 dark:bg-[#2c2c2e]/70 rounded-xl transition-colors group glass-card"
                    >
                      <div className="flex-1 min-w-0">
                        <p className="text-[15px] font-medium text-gray-900 dark:text-white truncate">
                          {model.name}
                        </p>
                        <p className="text-[13px] text-gray-500 dark:text-[#98989d] truncate">
                          {model.description}
                        </p>
                      </div>

                      {/* Botón de descarga / Progreso */}
                      <div className="shrink-0">
                        {downloadingModel === model.name ? (
                          <CircularProgress progress={downloadProgress} size={44} strokeWidth={3} />
                        ) : downloadSuccess === model.name ? (
                          <CheckCircle className="w-5 h-5 text-green-500 dark:text-green-400" />
                        ) : (
                          <motion.button
                            whileTap={{ scale: 0.95 }}
                            onClick={() => handleDownload(model)}
                            disabled={!!downloadingModel}
                            className="flex items-center gap-1.5 px-3 py-2 bg-ios-blue hover:bg-ios-blueHover disabled:opacity-40 disabled:cursor-not-allowed rounded-xl text-[13px] font-medium text-white transition-all shadow-ios dark:shadow-ios-dark"
                            title={`Descargar ${model.name}`}
                          >
                            <Download className="w-4 h-4" />
                            <span className="hidden sm:inline">Descargar</span>
                          </motion.button>
                        )}
                      </div>
                    </motion.div>
                  ))}
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
