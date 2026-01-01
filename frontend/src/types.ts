export interface Message {
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
}

export interface MoodEntry {
  date: string;
  mood: number;
  note: string;
  insights?: string[];
  suggestions?: string[];
}

export interface Conversation {
  _id: string;
  title: string;
  createdAt: string;
  messageCount: number;
}
