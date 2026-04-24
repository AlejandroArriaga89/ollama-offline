import { useChatStore } from '../store/chatStore';
import { useSettingsStore } from '../store/settingsStore';
import { MessageSquare, Trash2, Plus, Sun, Moon } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export function ChatSidebar() {
  const { chats, currentChatId, setCurrentChat, createChat, deleteChat } = useChatStore();
  const { theme, toggleTheme } = useSettingsStore();

  const formatDate = (timestamp: number): string => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffDays = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60 * 24));

    if (diffDays === 0) {
      return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } else if (diffDays === 1) {
      return 'Ayer';
    } else if (diffDays < 7) {
      return date.toLocaleDateString([], { weekday: 'short' });
    } else {
      return date.toLocaleDateString([], { month: 'short', day: 'numeric' });
    }
  };

  return (
    <div className="flex flex-col h-full w-80 glass-sidebar border-r border-black/5 dark:border-white/5 transition-colors duration-300">
      {/* Header */}
      <div className="px-5 pt-5 pb-4">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 bg-gradient-to-br from-[#007AFF] to-[#5856D6] rounded-[14px] flex items-center justify-center shadow-lg shadow-blue-500/20">
            <MessageSquare className="w-5 h-5 text-white" />
          </div>
          <div className="flex-1 min-w-0">
            <h1 className="text-[17px] font-semibold text-gray-900 dark:text-white tracking-tight transition-colors">Ollama Chat</h1>
            <p className="text-[13px] text-gray-500 dark:text-[#98989d] transition-colors">AI Local</p>
          </div>
          {/* Theme Toggle */}
          <motion.button
            whileTap={{ scale: 0.9 }}
            onClick={toggleTheme}
            className="p-2 rounded-xl hover:bg-black/5 dark:hover:bg-white/10 transition-colors"
            title={theme === 'dark' ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
          >
            <AnimatePresence mode="wait" initial={false}>
              {theme === 'dark' ? (
                <motion.div
                  key="sun"
                  initial={{ rotate: -90, opacity: 0 }}
                  animate={{ rotate: 0, opacity: 1 }}
                  exit={{ rotate: 90, opacity: 0 }}
                  transition={{ duration: 0.2 }}
                >
                  <Sun className="w-5 h-5 text-yellow-400" />
                </motion.div>
              ) : (
                <motion.div
                  key="moon"
                  initial={{ rotate: 90, opacity: 0 }}
                  animate={{ rotate: 0, opacity: 1 }}
                  exit={{ rotate: -90, opacity: 0 }}
                  transition={{ duration: 0.2 }}
                >
                  <Moon className="w-5 h-5 text-gray-600" />
                </motion.div>
              )}
            </AnimatePresence>
          </motion.button>
        </div>

        <motion.button
          whileTap={{ scale: 0.98 }}
          onClick={createChat}
          className="flex items-center justify-center w-full gap-2 px-4 py-3 text-[15px] font-medium text-white bg-ios-blue hover:bg-ios-blueHover active:scale-[0.98] rounded-xl transition-all duration-150 shadow-ios dark:shadow-ios-dark"
        >
          <Plus className="w-5 h-5" />
          Nueva conversación
        </motion.button>
      </div>

      {/* Chat List */}
      <div className="flex-1 overflow-y-auto px-3">
        {chats.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-40 text-gray-400 dark:text-[#98989d] text-sm space-y-3 transition-colors">
            <div className="w-14 h-14 bg-white/60 dark:bg-[#2c2c2e] rounded-2xl flex items-center justify-center glass-card">
              <MessageSquare className="w-6 h-6 opacity-50" />
            </div>
            <p>No hay chats</p>
          </div>
        ) : (
          <div className="space-y-1">
            {chats.map((chat, index) => (
              <motion.div
                key={chat.id}
                onClick={() => setCurrentChat(chat.id)}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05, duration: 0.3 }}
                className={`group flex items-center gap-3 px-3 py-3 rounded-xl cursor-pointer transition-all duration-200 ${
                  currentChatId === chat.id
                    ? 'bg-white/70 dark:bg-[#2c2c2e] border border-black/5 dark:border-[#3a3a3c] shadow-ios dark:shadow-ios-dark'
                    : 'hover:bg-white/40 dark:hover:bg-[#2c2c2e]/50 border border-transparent'
                }`}
              >
                <div className="flex-1 min-w-0">
                  <p className="text-[15px] font-medium text-gray-900 dark:text-white truncate transition-colors">{chat.title}</p>
                  <p className="text-[13px] text-gray-500 dark:text-[#98989d] transition-colors">
                    {formatDate(chat.updatedAt)} · {chat.messages.length} mensajes
                  </p>
                </div>
                <motion.button
                  whileTap={{ scale: 0.9 }}
                  onClick={(e) => {
                    e.stopPropagation();
                    deleteChat(chat.id);
                  }}
                  className="opacity-0 group-hover:opacity-100 p-2 text-gray-400 dark:text-[#98989d] hover:text-red-400 hover:bg-red-400/10 rounded-lg transition-all duration-150"
                  title="Eliminar chat"
                >
                  <Trash2 className="w-4 h-4" />
                </motion.button>
              </motion.div>
            ))}
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="px-5 py-4 border-t border-black/5 dark:border-white/5 transition-colors">
        <p className="text-[12px] text-gray-500 dark:text-[#98989d] text-center transition-colors">
          {chats.length} {chats.length === 1 ? 'conversación' : 'conversaciones'}
        </p>
      </div>
    </div>
  );
}
