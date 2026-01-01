declare global {
  namespace Express {
    interface Request {
      user?: { id: string };
    }
  }
}

export interface User {
  _id?: string;
  email: string;
  password: string;
  name: string;
  moodHistory: MoodEntry[];
}

export interface MoodEntry {
  date: Date;
  mood: number;
  note?: string;
  triggers?: string[] | undefined;  // ✅ Explicitly allow undefined
  copingStrategies?: string[] | undefined;  // ✅ Explicitly allow undefined
}

export interface Conversation {
  _id?: string;
  userId: string;
  messages: Message[];
  createdAt: Date;
  title?: string;
}

export interface Message {
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}
