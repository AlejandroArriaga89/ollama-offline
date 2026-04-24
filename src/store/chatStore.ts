import { create } from 'zustand';

export interface Message {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: number;
}

export interface Chat {
  id: string;
  title: string;
  messages: Message[];
  createdAt: number;
  updatedAt: number;
}

interface ChatState {
  chats: Chat[];
  currentChatId: string | null;
  currentChat: Chat | null;
  createChat: () => string;
  setCurrentChat: (chatId: string) => void;
  addMessage: (message: Omit<Message, 'id' | 'timestamp'>) => void;
  deleteChat: (chatId: string) => void;
  clearChat: () => void;
  truncateMessagesAfter: (messageId: string) => void;
}

const generateId = () => Math.random().toString(36).substring(2, 15);

const STORAGE_KEY = 'ollama-offline-chats';

function loadFromStorage(): { chats: Chat[]; currentChatId: string | null } {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return { chats: parsed.chats || [], currentChatId: parsed.currentChatId || null };
    }
  } catch { /* ignore */ }
  return { chats: [], currentChatId: null };
}

export const useChatStore = create<ChatState>((set, get) => {
  const saved = loadFromStorage();

  const persist = (partial: Partial<ChatState>) => {
    const next = { ...get(), ...partial };
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ chats: next.chats, currentChatId: next.currentChatId }));
    } catch { /* ignore */ }
    set(partial);
  };

  return {
    chats: saved.chats,
    currentChatId: saved.currentChatId,
    currentChat: saved.chats.find((c) => c.id === saved.currentChatId) || null,

    createChat: () => {
      const id = generateId();
      const newChat: Chat = {
        id,
        title: 'Nueva conversación',
        messages: [],
        createdAt: Date.now(),
        updatedAt: Date.now(),
      };
      const state = get();
      persist({
        chats: [newChat, ...state.chats],
        currentChatId: id,
        currentChat: newChat,
      });
      return id;
    },

    setCurrentChat: (chatId: string) => {
      const chat = get().chats.find((c) => c.id === chatId) || null;
      if (chat) {
        persist({ currentChatId: chatId, currentChat: chat });
      }
    },

    addMessage: (message) => {
      const { currentChatId, chats } = get();
      if (!currentChatId) return;

      const newMessage: Message = {
        ...message,
        id: generateId(),
        timestamp: Date.now(),
      };

      const updatedChats = chats.map((chat) =>
        chat.id === currentChatId
          ? {
              ...chat,
              messages: [...chat.messages, newMessage],
              updatedAt: Date.now(),
              title:
                chat.messages.length === 0 && message.role === 'user'
                  ? message.content.slice(0, 30) + (message.content.length > 30 ? '...' : '')
                  : chat.title,
            }
          : chat
      );

      const updatedChat = updatedChats.find((c) => c.id === currentChatId) || null;
      persist({ chats: updatedChats, currentChat: updatedChat });
    },

    deleteChat: (chatId: string) => {
      const { chats, currentChatId } = get();
      const remaining = chats.filter((c) => c.id !== chatId);
      if (currentChatId === chatId) {
        const next = remaining[0] || null;
        persist({ chats: remaining, currentChatId: next?.id || null, currentChat: next });
      } else {
        persist({ chats: remaining });
      }
    },

    clearChat: () => {
      const { currentChatId, chats } = get();
      if (!currentChatId) return;

      const updatedChats = chats.map((chat) =>
        chat.id === currentChatId
          ? { ...chat, messages: [], updatedAt: Date.now(), title: 'Nueva conversación' }
          : chat
      );

      const updatedChat = updatedChats.find((c) => c.id === currentChatId) || null;
      persist({ chats: updatedChats, currentChat: updatedChat });
    },

    truncateMessagesAfter: (messageId: string) => {
      const { currentChatId, chats } = get();
      if (!currentChatId) return;

      const chat = chats.find((c) => c.id === currentChatId);
      if (!chat) return;

      const messageIndex = chat.messages.findIndex((m) => m.id === messageId);
      if (messageIndex === -1) return;

      const truncatedMessages = chat.messages.slice(0, messageIndex);

      const updatedChats = chats.map((c) =>
        c.id === currentChatId
          ? { ...c, messages: truncatedMessages, updatedAt: Date.now() }
          : c
      );

      const updatedChat = updatedChats.find((c) => c.id === currentChatId) || null;
      persist({ chats: updatedChats, currentChat: updatedChat });
    },
  };
});
