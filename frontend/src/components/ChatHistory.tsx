/* eslint-disable @typescript-eslint/no-unused-vars */
import { useEffect, useState } from 'react';
import { MessageSquare, Calendar, Clock, X } from 'lucide-react';
import { motion } from 'framer-motion';
import { useTherapyContext } from '../context/TherapyProvider';

interface Conversation {
  _id: string;
  title: string;
  createdAt: string;
  messageCount: number;
}

export default function ChatHistory() {
  const { conversations, loadConversation, loadConversations, loading } = useTherapyContext();
  const [selectedConversation, setSelectedConversation] = useState<string | null>(null);
  const { messages } = useTherapyContext();

  useEffect(() => {
    loadConversations(); // Load conversations on mount
  }, [loadConversations]);

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric',
      year: 'numeric'
    });
  };

  const formatTime = (dateString: string) => {
    return new Date(dateString).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  if (loading) {
    return (
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white/70 backdrop-blur-xl rounded-3xl p-8 shadow-2xl border border-white/50 h-full flex items-center justify-center"
      >
        <div className="text-center">
          <div className="w-8 h-8 border-2 border-sagePurple-200 border-t-sagePurple-600 rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-sage-600">Loading conversations...</p>
        </div>
      </motion.div>
    );
  }

  return (
    <div className="h-full flex flex-col space-y-4">
      {/* History List - SAME DESIGN */}
      <div className="flex-1 min-h-0">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 max-h-full overflow-y-auto p-2 bg-gray-50 rounded-2xl scrollbar-thin scrollbar-thumb-gray-300">
          {conversations.map((conv) => (
            <motion.button
              key={conv._id}
              onClick={() => {
                loadConversation(conv._id);
                setSelectedConversation(conv._id);
              }}
              className={`p-4 rounded-2xl border-2 transition-all group hover:shadow-xl ${
                selectedConversation === conv._id
                  ? 'border-purple-500 bg-purple-50 shadow-lg scale-105'
                  : 'border-gray-200 bg-white hover:border-purple-300 hover:bg-purple-50'
              }`}
            >
              <h4 className="font-bold text-gray-900 mb-1 line-clamp-2">{conv.title}</h4>
              <p className="text-xs text-gray-500 mb-2">{conv.messageCount} messages</p>
              <p className="text-xs text-gray-400">
                {new Date(conv.createdAt).toLocaleDateString()}
              </p>
            </motion.button>
          ))}
        </div>
      </div>

      {/* ✅ FIXED: FULL HEIGHT Preview (Same Design) */}
      {selectedConversation && messages.length > 0 && (
        <motion.div 
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          exit={{ opacity: 0, height: 0 }}
          className="p-6 bg-white rounded-3xl shadow-xl border border-gray-200 flex flex-col max-h-96" // ✅ Fixed height
        >
          {/* Header - SAME DESIGN */}
          <div className="flex items-center justify-between mb-4 pb-4 border-b border-gray-200">
            <h3 className="text-xl font-bold text-gray-900">Conversation Preview</h3>
            <motion.button
              onClick={() => setSelectedConversation(null)}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="p-1.5 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-all text-sm font-medium flex items-center gap-1"
            >
              <X className="w-4 h-4" />
              Close
            </motion.button>
          </div>
          
          {/* ✅ FULL HEIGHT SCROLLABLE Messages - SAME STYLE */}
          <div className="flex-1 min-h-0 overflow-y-auto space-y-3 pr-2 max-h-60 scrollbar-thin scrollbar-thumb-gray-300">
            {messages.slice(-15).map((message, index) => ( // ✅ More messages (15)
              <div key={index} className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-md px-4 py-3 rounded-2xl shadow-sm ${
                  message.role === 'user' 
                    ? 'bg-gradient-to-r from-purple-100 to-pink-100 text-purple-900 ml-auto border border-purple-200'
                    : 'bg-gray-100 text-gray-900 border border-gray-200'
                }`}>
                  <p className="text-sm leading-relaxed whitespace-pre-wrap break-words">{message.content}</p>
                </div>
              </div>
            ))}
          </div>
          
          {/* Footer - SAME DESIGN */}
          <div className="mt-6 pt-4 border-t border-gray-200 text-center text-sm text-gray-500 bg-gray-50 rounded-xl py-3">
            👆 Click "Active Chat" to continue this conversation
          </div>
        </motion.div>
      )}
    </div>
  );
}
