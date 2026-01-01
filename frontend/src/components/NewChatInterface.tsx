// src/components/NewChatInterface.tsx
import { useTherapyContext } from '../context/TherapyProvider';
import { useState, useEffect } from 'react';

export default function NewChatInterface() {
  const { sendMessage, startNewChat } = useTherapyContext();
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    startNewChat();  // ✅ Clears everything
  }, [startNewChat]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || loading) return;

    setLoading(true);
    
    try {
      await sendMessage(input);
      setInput('');
      
      // ✅ DIRECTLY SWITCH TO ACTIVE TAB
      const activeTabButton = document.querySelector('[data-tab="active-chat"]') as HTMLButtonElement;
      if (activeTabButton) {
        activeTabButton.click();  // ✅ Simulate click
      }
    } catch (error) {
      console.error('Send failed:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="h-96 bg-white rounded-3xl shadow-2xl border border-gray-200 flex flex-col">
      {/* Empty chat prompt */}
      <div className="flex-1 p-8 flex flex-col justify-center items-center text-center bg-gradient-to-b from-purple-50 to-pink-50 rounded-t-3xl">
        <div className="w-24 h-24 bg-gradient-to-r from-purple-400 to-pink-400 rounded-3xl flex items-center justify-center mb-6 shadow-xl">
          <svg className="w-12 h-12 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
          </svg>
        </div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Start a new conversation</h2>
        <p className="text-gray-600 max-w-md mb-8">SageMind will remember this chat and you can find it in your history.</p>
      </div>

      {/* Input */}
    <div className="flex-0 p-6 pb-8 border-t border-gray-200 bg-white rounded-b-3xl"> 
      <form onSubmit={handleSubmit} className="p-6 border-t border-gray-200">
        <div className="flex gap-3">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Type your first message..."
            className="flex-1 px-4 py-3 rounded-2xl border border-gray-300 focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none"
            disabled={loading}
          />
          <button
            type="submit"
            disabled={loading || !input.trim()}
            className="px-6 py-3 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-2xl font-semibold shadow-lg hover:from-purple-600 hover:to-pink-600 disabled:opacity-50 transition-all whitespace-nowrap"
          >
            Send
          </button>
        </div>
      </form>
      </div>
    </div>
  );
}
