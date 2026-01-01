import mongoose from 'mongoose';
import { Conversation } from '../types';

const conversationSchema = new mongoose.Schema<Conversation>({
  userId: { type: mongoose.Schema.Types.Mixed, ref: 'User', required: true },
  messages: [{
    role: { type: String, enum: ['user', 'assistant'], required: true },
    content: { type: String, required: true },
    timestamp: { type: Date, default: Date.now }
  }],
  title: String
}, { timestamps: true });

export default mongoose.model('Conversation', conversationSchema);
