/* eslint-disable react-hooks/set-state-in-effect */
/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable @typescript-eslint/no-unused-vars */
import { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import type { Message, MoodEntry } from '../types';

export interface Conversation {
  _id: string;
  title: string;
  createdAt: string;
  messageCount: number;
}

export function useTherapy() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [moodHistory, setMoodHistory] = useState<MoodEntry[]>([]);
  const [loading, setLoading] = useState(false);
  const [currentConversationId, setCurrentConversationId] = useState<string | null>(null);

   const startNewChat = useCallback(async () => {
    console.log('🆕 Starting completely new chat');
    setMessages([]);  // ✅ Clear messages
    setCurrentConversationId(null);  // ✅ No conversation ID
  }, []);

  const sendMessage = useCallback(async (message: string) => {
    // ✅ If no conversation, backend creates new one
    setLoading(true);
    const newMessage: Message = { 
      role: 'user' as const, 
      content: message, 
      timestamp: new Date().toISOString() 
    };
    setMessages(prev => [...prev, newMessage]);

    try {
      const { data } = await axios.post('/api/therapy/chat', {
        message,
        conversationId: currentConversationId  // null = new chat
      });

      const assistantMessage = data.messages[data.messages.length - 1];
      setMessages(prev => [...prev, {
        role: 'assistant' as const,
        content: assistantMessage.content,
        timestamp: new Date().toISOString()
      }]);
      setCurrentConversationId(data.conversation);  // Backend assigns new ID
    } catch (error: any) {
      console.error('❌ Send failed:', error);
      // ... error handling
    }
    setLoading(false);
  }, [currentConversationId]);

  const logMood = useCallback(async (mood: number, note: string) => {
    try {
      console.log('💾 Logging mood:', { mood, note });
      await axios.post('/api/therapy/mood', { mood, note });
      
      // Refresh immediately
      const { data } = await axios.get('/api/therapy/mood-history');
      setMoodHistory(data.moodHistory || []);
      console.log('✅ Mood logged:', data.moodHistory?.length, 'entries');
    } catch (error: any) {
      console.error('❌ Mood failed:', error.response?.data);
      throw error;
    }
  }, []);

  const loadConversation = useCallback(async (conversationId: string) => {
    try {
      console.log('📂 Loading:', conversationId);
      const { data } = await axios.get(`/api/therapy/conversations/${conversationId}`);
      
      setMessages(data.messages.map((m: any) => ({
        role: m.role as 'user' | 'assistant',
        content: m.content,
        timestamp: m.timestamp
      })));
      setCurrentConversationId(conversationId);
      console.log('✅ Loaded conversation');
    } catch (error: any) {
      console.error('❌ Load failed:', error.response?.status, error.response?.data);
    }
  }, []);

  const loadConversations = useCallback(async () => {
    try {
      console.log('🔄 Loading conversations...');
      const { data } = await axios.get('/api/therapy/conversations');
      
      const formatted: Conversation[] = data.map((conv: any) => ({
        _id: conv._id,
        title: conv.title || `Chat on ${new Date(conv.createdAt).toLocaleDateString()}`,
        createdAt: conv.createdAt,
        messageCount: conv.messages?.length || 0
      }));
      
      setConversations(formatted);
      console.log('✅ Conversations:', formatted.length);
    } catch (error: any) {
      console.error('❌ Conversations failed:', error.response?.status, error.response?.data);
    }
  }, []);

  const fetchMoodHistory = useCallback(async () => {
    try {
      const { data } = await axios.get('/api/therapy/mood-history');
      setMoodHistory(data.moodHistory || []);
    } catch (error: any) {
      console.error('❌ Mood history failed');
    }
  }, []);

  // ✅ Auto-load on mount + user change
  useEffect(() => {
    loadConversations();
    fetchMoodHistory();
  }, []);

  return {
    messages,
    conversations,
    moodHistory,
    loading,
    sendMessage,
    logMood,
    loadConversations,
    loadConversation,
    setMessages,
    fetchMoodHistory,
    startNewChat
  };
}
