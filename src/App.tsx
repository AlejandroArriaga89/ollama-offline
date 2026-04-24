import { useEffect } from 'react';
import { Chat } from './components/Chat';
import { ChatSidebar } from './components/ChatSidebar';
import { useSettingsStore } from './store/settingsStore';

function App() {
  const { theme } = useSettingsStore();

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [theme]);

  return (
    <div className="flex h-screen w-full bg-ios-gray-100 text-gray-900 dark:bg-black dark:text-white overflow-hidden transition-colors duration-300">
      {/* Sidebar */}
      <ChatSidebar />

      {/* Main Chat Area */}
      <div className="flex-1 min-w-0 relative">
        <Chat />
      </div>
    </div>
  );
}

export default App;
