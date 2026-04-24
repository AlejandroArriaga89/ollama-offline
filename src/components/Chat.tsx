import { useState, useRef, useEffect, useCallback, type FormEvent } from 'react';
import { Send, Plus, Settings, Trash2, AlertCircle, Loader2, X, Copy, Pencil, RefreshCw, ChevronDown, Download } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useOllama } from '../hooks/useOllama';
import { useChatStore } from '../store/chatStore';
import { useSettingsStore } from '../store/settingsStore';
import { MarkdownMessage } from './MarkdownMessage';
import { SettingsPanel } from './SettingsPanel';
import { ModelDownloader } from './ModelDownloader';

export function Chat() {
  const [input, setInput] = useState('');
  const { currentChat, addMessage, clearChat, createChat, truncateMessagesAfter } = useChatStore();
  const { generateResponse, listLocalModels, checkConnection, cancelGeneration } = useOllama();
  const { options: aiOptions, selectedModel, setSelectedModel } = useSettingsStore();
  const [isLoading, setIsLoading] = useState(false);
  const [streamingText, setStreamingText] = useState('');
  const [error, setError] = useState('');
  const [models, setModels] = useState<string[]>([]);
  const [ollamaConnected, setOllamaConnected] = useState<boolean | null>(null);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [downloaderOpen, setDownloaderOpen] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [showModelPicker, setShowModelPicker] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Check Ollama connection on mount
  useEffect(() => {
    checkConnection().then(setOllamaConnected);
  }, [checkConnection]);

  // Load models
  useEffect(() => {
    listLocalModels().then((m) => {
      const names = m.map((mod) => mod.name);
      setModels(names);
      if (names.length > 0 && !selectedModel) {
        setSelectedModel(names[0]);
      }
    });
  }, [listLocalModels, selectedModel]);

  // Recargar modelos después de descargar uno nuevo
  const handleModelDownloaded = useCallback(() => {
    listLocalModels().then((m) => {
      const names = m.map((mod) => mod.name);
      setModels(names);
      if (names.length > 0 && !selectedModel) {
        setSelectedModel(names[0]);
      }
    });
  }, [listLocalModels, selectedModel]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [currentChat?.messages, streamingText]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;
    if (!selectedModel) {
      setError('Selecciona un modelo primero');
      return;
    }

    const userMessage = input.trim();
    setInput('');
    setError('');
    setStreamingText('');
    setIsLoading(true);

    addMessage({
      role: 'user',
      content: userMessage,
    });

    try {
      const messages = (currentChat?.messages || [])
        .slice(-10)
        .map((m) => ({ role: m.role, content: m.content }));
      messages.push({ role: 'user', content: userMessage });

      let fullResponse = '';
      await generateResponse(
        selectedModel,
        messages,
        (chunk) => {
          fullResponse += chunk;
          setStreamingText(fullResponse);
        },
        aiOptions
      );

      if (fullResponse) {
        addMessage({
          role: 'assistant',
          content: fullResponse,
        });
      }
      setStreamingText('');
    } catch (err) {
      if ((err as Error).name === 'AbortError') {
        if (streamingText) {
          addMessage({ role: 'assistant', content: streamingText });
        }
      } else {
        const msg = err instanceof Error ? err.message : 'Error desconocido';
        if (msg.includes('fetch') || msg.includes('Failed')) {
          setError('No se pudo conectar con Ollama. ¿Está corriendo en localhost:11434?');
          setOllamaConnected(false);
        } else {
          setError(msg);
        }
      }
    } finally {
      setIsLoading(false);
      setStreamingText('');
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  const adjustTextareaHeight = () => {
    const textarea = textareaRef.current;
    if (textarea) {
      textarea.style.height = 'auto';
      textarea.style.height = `${Math.min(textarea.scrollHeight, 120)}px`;
    }
  };

  useEffect(() => {
    adjustTextareaHeight();
  }, [input]);

  const handleNewChat = () => {
    createChat();
    setError('');
    setStreamingText('');
  };

  const handleCancel = () => {
    cancelGeneration();
  };

  const handleCopy = async (messageId: string, content: string) => {
    await navigator.clipboard.writeText(content);
    setCopiedId(messageId);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleEdit = (messageId: string, content: string) => {
    if (isLoading) return;
    truncateMessagesAfter(messageId);
    setInput(content);
    textareaRef.current?.focus();
  };

  const handleRetry = async (messageIndex: number) => {
    if (isLoading || !currentChat) return;
    const messages = currentChat.messages.slice(0, messageIndex);
    const lastUserMsg = [...messages].reverse().find((m) => m.role === 'user');
    if (!lastUserMsg) return;

    truncateMessagesAfter(currentChat.messages[messageIndex].id);
    setError('');
    setStreamingText('');
    setIsLoading(true);

    const contextMessages = messages.slice(-10).map((m) => ({ role: m.role, content: m.content }));

    try {
      let fullResponse = '';
      await generateResponse(
        selectedModel,
        contextMessages,
        (chunk) => {
          fullResponse += chunk;
          setStreamingText(fullResponse);
        },
        aiOptions
      );
      if (fullResponse) {
        addMessage({ role: 'assistant', content: fullResponse });
      }
      setStreamingText('');
    } catch (err) {
      if ((err as Error).name === 'AbortError') {
        if (streamingText) addMessage({ role: 'assistant', content: streamingText });
      } else {
        const msg = err instanceof Error ? err.message : 'Error desconocido';
        if (msg.includes('fetch') || msg.includes('Failed')) {
          setError('No se pudo conectar con Ollama. ¿Está corriendo en localhost:11434?');
          setOllamaConnected(false);
        } else {
          setError(msg);
        }
      }
    } finally {
      setIsLoading(false);
      setStreamingText('');
    }
  };

  // Empty state: no chat selected
  if (!currentChat) {
    return (
      <div className="flex h-full items-center justify-center bg-white dark:bg-black transition-colors duration-300">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 8 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.4, ease: [0.34, 1.56, 0.64, 1] }}
          className="text-center space-y-6"
        >
          <div className="w-20 h-20 bg-gradient-to-br from-[#007AFF] to-[#5856D6] rounded-[24px] flex items-center justify-center mx-auto shadow-xl shadow-blue-500/20">
            <Plus className="w-10 h-10 text-white" />
          </div>
          <div className="space-y-2">
            <h2 className="text-2xl font-semibold text-gray-900 dark:text-white transition-colors">Sin conversación activa</h2>
            <p className="text-gray-500 dark:text-[#98989d] text-[17px] transition-colors">Empieza una nueva conversación para chatear con Ollama</p>
          </div>
          <motion.button
            whileTap={{ scale: 0.96 }}
            onClick={handleNewChat}
            className="flex items-center gap-2 px-8 py-4 bg-ios-blue text-white rounded-2xl text-[17px] font-medium hover:bg-ios-blueHover active:scale-[0.96] transition-all duration-200 mx-auto shadow-ios dark:shadow-ios-dark"
          >
            <Plus className="w-5 h-5" />
            Nueva conversación
          </motion.button>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full bg-white dark:bg-black transition-colors duration-300">
      {/* Header */}
      <div className="relative z-10 flex items-center justify-between px-5 py-4 border-b border-black/5 dark:border-white/5 ios-blur bg-white/70 dark:bg-black/70 transition-colors duration-300"
       style={{ backdropFilter: 'saturate(180%) blur(20px)' }}>
        <div className="flex items-center gap-4 flex-1 min-w-0">
          <motion.button
            whileTap={{ scale: 0.95 }}
            onClick={handleNewChat}
            className="flex items-center gap-2 text-[15px] text-gray-500 dark:text-[#98989d] hover:text-gray-900 dark:hover:text-white transition-colors shrink-0"
          >
            <Plus className="w-5 h-5" />
            <span className="hidden sm:inline">Nueva</span>
          </motion.button>
          {currentChat.messages.length > 0 && (
            <motion.button
              whileTap={{ scale: 0.95 }}
              onClick={clearChat}
              className="flex items-center gap-2 text-[15px] text-red-500 dark:text-red-400 hover:text-red-600 dark:hover:text-red-300 transition-colors shrink-0"
            >
              <Trash2 className="w-4 h-4" />
              <span className="hidden sm:inline">Limpiar</span>
            </motion.button>
          )}
          <div className="flex items-center gap-3 ml-auto">
            {ollamaConnected === false && (
              <div className="flex items-center gap-1.5 text-[13px] text-red-500 dark:text-red-400 bg-red-500/10 px-3 py-1.5 rounded-full">
                <AlertCircle className="w-3.5 h-3.5" />
                Ollama offline
              </div>
            )}

            {/* Botón de descargar modelos */}
            <motion.button
              whileTap={{ scale: 0.95 }}
              onClick={() => setDownloaderOpen(true)}
              className="flex items-center gap-1.5 px-3 py-2 bg-gray-100 dark:bg-[#2c2c2e] hover:bg-gray-200 dark:hover:bg-[#3a3a3c] border border-gray-200 dark:border-[#3a3a3c] rounded-xl text-[13px] text-gray-900 dark:text-white transition-all"
              title="Descargar modelos"
            >
              <Download className="w-4 h-4 text-ios-blue" />
              <span className="hidden sm:inline">Modelos</span>
            </motion.button>

            {/* iOS-style Model Picker */}
            <div className="relative">
              <motion.button
                whileTap={{ scale: 0.97 }}
                onClick={() => setShowModelPicker(!showModelPicker)}
                className="flex items-center gap-2 px-4 py-2 bg-gray-100 dark:bg-[#1c1c1e] hover:bg-gray-200 dark:hover:bg-[#2c2c2e] border border-gray-200 dark:border-[#3a3a3c] rounded-xl text-[15px] text-gray-900 dark:text-white transition-all"
              >
                <span className="max-w-[120px] truncate">{selectedModel || 'Seleccionar'}</span>
                <ChevronDown className={`w-4 h-4 text-gray-400 dark:text-[#98989d] transition-transform ${showModelPicker ? 'rotate-180' : ''}`} />
              </motion.button>

              <AnimatePresence>
                {showModelPicker && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.95, y: -4 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95, y: -4 }}
                    transition={{ duration: 0.15 }}
                    className="absolute top-full right-0 mt-2 w-64 bg-white/90 dark:bg-[#1c1c1e]/90 border border-black/5 dark:border-[#3a3a3c] rounded-2xl shadow-2xl dark:shadow-black/50 z-50 overflow-hidden glass-panel"
                  >
                    <div className="p-2">
                      <p className="text-[11px] text-gray-500 dark:text-[#98989d] px-3 py-2 uppercase tracking-wider">Modelos</p>
                      {models.length === 0 ? (
                        <p className="text-[13px] text-gray-400 dark:text-[#98989d] px-3 py-2">Sin modelos</p>
                      ) : (
                        models.map((model) => (
                          <motion.button
                            key={model}
                            whileTap={{ scale: 0.98 }}
                            onClick={() => {
                              setSelectedModel(model);
                              setShowModelPicker(false);
                            }}
                            className={`w-full text-left px-3 py-2.5 rounded-xl text-[15px] transition-all ${
                              selectedModel === model
                                ? 'bg-ios-blue text-white shadow-ios dark:shadow-ios-dark'
                                : 'text-gray-900 dark:text-white hover:bg-gray-100 dark:hover:bg-[#2c2c2e]'
                            }`}
                          >
                            {model}
                          </motion.button>
                        ))
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
        <motion.button
          whileTap={{ scale: 0.95 }}
          onClick={() => setSettingsOpen(true)}
          className="text-gray-500 dark:text-[#98989d] hover:text-gray-900 dark:hover:text-white ml-4 p-2 rounded-xl hover:bg-gray-100 dark:hover:bg-[#1c1c1e] transition-all"
        >
          <Settings className="w-5 h-5" />
        </motion.button>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 py-6 space-y-4">
        {currentChat.messages.length === 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex flex-col items-center justify-center h-full text-gray-400 dark:text-[#98989d] space-y-3 transition-colors"
          >
            <div className="w-16 h-16 bg-gray-100 dark:bg-[#1c1c1e] rounded-2xl flex items-center justify-center glass-card">
              <Send className="w-7 h-7" />
            </div>
            <p className="text-[15px]">Escribe tu primer mensaje para comenzar</p>
          </motion.div>
        )}

        <AnimatePresence initial={false}>
          {currentChat.messages.map((message, index) => (
            <motion.div
              key={message.id || index}
              initial={{ opacity: 0, y: 10, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.3, ease: [0.32, 0.72, 0, 1] }}
              className={`group flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div className="flex flex-col max-w-[80%] sm:max-w-[75%]">
                {/* Actions */}
                <div className={`flex gap-1 mb-1 opacity-0 group-hover:opacity-100 transition-opacity ${
                  message.role === 'user' ? 'justify-end' : 'justify-start'
                }`}>
                  <motion.button
                    whileTap={{ scale: 0.9 }}
                    onClick={() => handleCopy(message.id, message.content)}
                    className="p-1.5 text-gray-400 dark:text-[#98989d] hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-[#2c2c2e] rounded-lg transition-all"
                    title="Copiar"
                  >
                    <Copy className="w-3.5 h-3.5" />
                  </motion.button>
                  {message.role === 'user' ? (
                    <motion.button
                      whileTap={{ scale: 0.9 }}
                      onClick={() => handleEdit(message.id, message.content)}
                      className="p-1.5 text-gray-400 dark:text-[#98989d] hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-[#2c2c2e] rounded-lg transition-all"
                      title="Editar"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </motion.button>
                  ) : (
                    <motion.button
                      whileTap={{ scale: 0.9 }}
                      onClick={() => handleRetry(index)}
                      className="p-1.5 text-gray-400 dark:text-[#98989d] hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-[#2c2c2e] rounded-lg transition-all"
                      title="Reintentar"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                    </motion.button>
                  )}
                </div>

                {/* Message Bubble */}
                <div
                  className={`px-5 py-3.5 ${
                    message.role === 'user'
                      ? 'glass-message-user text-white rounded-[22px] rounded-br-[8px]'
                      : 'glass-message-assistant dark:glass-message-assistant-dark text-gray-900 dark:text-white rounded-[22px] rounded-bl-[8px]'
                  }`}
                >
                  <MarkdownMessage content={message.content} isUser={message.role === 'user'} />
                </div>

                {/* Copy feedback */}
                <AnimatePresence>
                  {copiedId === message.id && (
                    <motion.p
                      initial={{ opacity: 0, y: -4 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -4 }}
                      className={`text-[11px] text-gray-400 dark:text-[#98989d] mt-1 ${message.role === 'user' ? 'text-right' : ''}`}
                    >
                      Copiado
                    </motion.p>
                  )}
                </AnimatePresence>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>

        {/* Streaming indicator */}
        <AnimatePresence>
          {streamingText && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              className="flex justify-start"
            >
              <div className="max-w-[80%] sm:max-w-[75%] px-5 py-3.5 glass-message-assistant dark:glass-message-assistant-dark text-gray-900 dark:text-white rounded-[22px] rounded-bl-[8px]">
                <MarkdownMessage content={streamingText} isUser={false} />
                <span className="inline-block w-2 h-4 bg-ios-blue ml-1 animate-pulse rounded-full" />
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Loading dots */}
        <AnimatePresence>
          {isLoading && !streamingText && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              className="flex justify-start"
            >
              <div className="glass-message-assistant dark:glass-message-assistant-dark rounded-[22px] rounded-bl-[8px] px-5 py-4">
                <div className="flex gap-1.5">
                  <div className="w-2 h-2 bg-gray-400 dark:bg-[#98989d] rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                  <div className="w-2 h-2 bg-gray-400 dark:bg-[#98989d] rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                  <div className="w-2 h-2 bg-gray-400 dark:bg-[#98989d] rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Error */}
        <AnimatePresence>
          {error && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="flex justify-center"
            >
              <div className="bg-red-500/10 border border-red-500/20 text-red-500 dark:text-red-400 rounded-2xl px-5 py-3 flex items-start gap-2.5 max-w-[80%]">
                <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
                <div className="text-[15px]">{error}</div>
                <motion.button
                  whileTap={{ scale: 0.9 }}
                  onClick={() => setError('')}
                  className="shrink-0 hover:text-red-600 dark:hover:text-red-300"
                >
                  <X className="w-4 h-4" />
                </motion.button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="border-t border-black/5 dark:border-white/5 px-5 py-4 bg-white/90 dark:bg-black/90 ios-blur transition-colors duration-300">
        <form onSubmit={handleSubmit} className="flex gap-3 items-end">
          <div className="flex-1 relative">
            <textarea
              ref={textareaRef}
              value={input}
              onChange={(e) => setInput(e.target.value.replace(/->/g, '→'))}
              onKeyDown={handleKeyDown}
              placeholder={
                models.length === 0
                  ? 'No hay modelos disponibles. Inicia Ollama primero.'
                  : 'Mensaje...'
              }
              disabled={isLoading || models.length === 0}
              className="w-full resize-none glass-input rounded-2xl px-4 py-3.5 text-[15px] text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-[#98989d] focus:outline-none max-h-[120px] min-h-[48px] disabled:opacity-50 transition-all"
              rows={1}
            />
          </div>
          {isLoading ? (
            <motion.button
              type="button"
              whileTap={{ scale: 0.9 }}
              onClick={handleCancel}
              className="flex-shrink-0 w-11 h-11 bg-red-500/20 text-red-500 dark:text-red-400 rounded-full hover:bg-red-500/30 active:scale-90 transition-all flex items-center justify-center"
              title="Cancelar generación"
            >
              <Loader2 className="w-5 h-5 animate-spin" />
            </motion.button>
          ) : (
            <motion.button
              type="submit"
              whileTap={{ scale: 0.9 }}
              disabled={!input.trim() || models.length === 0}
              className="flex-shrink-0 w-11 h-11 bg-ios-blue text-white rounded-full hover:bg-ios-blueHover disabled:opacity-30 disabled:cursor-not-allowed active:scale-90 transition-all flex items-center justify-center shadow-ios dark:shadow-ios-dark"
            >
              <Send className="w-5 h-5 ml-0.5" />
            </motion.button>
          )}
        </form>
      </div>

      <SettingsPanel open={settingsOpen} onClose={() => setSettingsOpen(false)} />
      <ModelDownloader
        open={downloaderOpen}
        onClose={() => setDownloaderOpen(false)}
        onModelDownloaded={handleModelDownloaded}
      />
    </div>
  );
}
