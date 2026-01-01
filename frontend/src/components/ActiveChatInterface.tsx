/* eslint-disable @typescript-eslint/no-unused-vars */
import { useTherapyContext } from '../context/TherapyProvider';
import { useState, useRef, useEffect } from 'react';
import { MessageSquare, Send } from 'lucide-react';

export default function ActiveChatInterface() {
  const { messages, sendMessage, currentConversationId, loading } = useTherapyContext();
  const [input, setInput] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;
    await sendMessage(input);
    setInput('');
  };

  if (messages.length === 0) {
    return (
      <div className="h-full bg-gradient-to-b from-purple-50 to-pink-50 rounded-3xl shadow-2xl border border-gray-200/50 flex flex-col items-center justify-center p-12 text-center overflow-hidden">
        {/* ✅ h-full + overflow-hidden + rounded-3xl */}
        <MessageSquare className="w-20 h-20 text-gray-400 mb-6" />
        <h3 className="text-xl font-semibold text-gray-900 mb-2">Continue your active conversation</h3>
        <p className="text-gray-500 max-w-sm">Your most recent chat will appear here. Send a message to continue.</p>
      </div>
    );
  }

  return (
    <div className="h-full bg-white rounded-3xl shadow-2xl border border-gray-200 flex flex-col overflow-hidden">
      {/* ✅ FIXED: h-full + overflow-hidden + rounded-3xl */}
      
      {/* Messages */}
      <div className="flex-1 p-6 overflow-y-auto space-y-4 bg-gradient-to-b from-gray-50/90 to-white pt-4">
        {/* ✅ pt-4 for top spacing */}
        {messages.map((message, index) => (
          <div
            key={index}
            className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div
              className={`max-w-xs lg:max-w-md px-4 py-3 rounded-2xl shadow-md transition-all hover:shadow-lg ${
                message.role === 'user'
                  ? 'bg-gradient-to-r from-purple-500 to-pink-500 text-white'
                  : 'bg-white/80 backdrop-blur-sm border border-gray-200/50 text-gray-900'
              }`}
            >
              <p className="text-sm leading-relaxed">{message.content}</p>
              <p className="text-xs opacity-75 mt-1">
                {new Date(message.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </p>
            </div>
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <form onSubmit={handleSubmit} className="p-6 border-t border-gray-200/50 bg-white/95 backdrop-blur-sm shrink-0">
        {/* ✅ shrink-0 prevents collapse */}
        <div className="flex gap-3">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Continue the conversation..."
            className="flex-1 px-5 py-4 rounded-2xl border-2 border-gray-200/50 focus:ring-4 focus:ring-purple-500/20 focus:border-purple-400 outline-none shadow-sm bg-white/80 backdrop-blur-sm transition-all placeholder-gray-500 text-base"
            disabled={loading}
          />
          <button
            type="submit"
            disabled={loading || !input.trim()}
            className="p-4 min-w-[52px] bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-2xl shadow-xl hover:from-purple-600 hover:to-pink-600 hover:shadow-2xl active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center justify-center"
          >
            <Send className="w-5 h-5" />
          </button>
        </div>
      </form>
    </div>
  );
}
