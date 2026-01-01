import express from 'express';
import { protect } from '../middleware/auth';
import Conversation from '../models/Conversation';
import User from '../models/User';
import { generateTherapyResponse } from '../services/aiTherapist';
import { Message, MoodEntry } from '../types';
import { analyzeConversationForSuggestions } from '../services/therapySummary';

const router = express.Router();

// Protected routes
router.use(protect);

router.post('/chat', async (req, res) => {
  try {
    const { message, conversationId } = req.body;
    const userId = req.user!.id;

    let conversation;

    // ✅ FIXED: Proper null handling
    if (conversationId) {
      conversation = await Conversation.findById(conversationId);
      
      // ✅ Check if conversation exists AND belongs to user
      if (!conversation || conversation.userId.toString() !== userId) {
        return res.status(404).json({ message: 'Conversation not found' });
      }
    } else {
      // Create new conversation
      conversation = new Conversation({ 
        userId, 
        messages: [] 
      });
    }

    // ✅ SAFE: conversation is guaranteed to exist here
    conversation.messages.push({ 
      role: 'user' as const, 
      content: message, 
      timestamp: new Date() 
    });
    
    // Generate AI response
    const aiResponse = await generateTherapyResponse(conversation.messages);
    conversation.messages.push({ 
      role: 'assistant' as const, 
      content: aiResponse, 
      timestamp: new Date() 
    });
    
    await conversation.save();

    res.json({ 
      conversation: conversation._id!.toString(),
      messages: conversation.messages.slice(-10),
      title: conversation.title || `Session ${new Date().toLocaleDateString()}`
    });
  } catch (error) {
    console.error('Chat error:', error);
    res.status(500).json({ message: 'Server error during chat' });
  }
});

router.post('/mood', async (req, res) => {
  try {
    const { mood, note } = req.body;
    const userId = req.user!.id;

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // ✅ ULTRA-SAFE: Let Mongoose handle defaults automatically
    user.moodHistory.push({
        date: new Date(),
        mood: Number(mood)

        // note, triggers, copingStrategies use schema defaults: '', [], []
        ,
        note: note || '',
        triggers: [],
        copingStrategies: []
    });
    
    await user.save();

    res.json({ 
      success: true, 
      moodHistory: user.moodHistory.slice(-30)
    });
  } catch (error) {
    console.error('Mood error:', error);
    res.status(500).json({ message: 'Mood logging failed' });
  }
});

router.get('/conversations', async (req, res) => {
  try {
    const userId = req.user!.id;
    const conversations = await Conversation.find({ userId })
      .sort({ createdAt: -1 })
      .limit(20);
    res.json(conversations);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch conversations' });
  }
});

router.get('/conversations/:id', async (req, res) => {
  try {
    const conversation = await Conversation.findById(req.params.id);
    if (!conversation || conversation.userId.toString() !== req.user!.id) {
      return res.status(404).json({ message: 'Conversation not found' });
    }
    res.json(conversation);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch conversation' });
  }
});

router.get('/mood-history', async (req, res) => {
  try {
    const user = await User.findById(req.user!.id);
    res.json({ moodHistory: user?.moodHistory.slice(-30) || [] });
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch mood history' });
  }
});

router.post("/summary", protect, async (req, res) => {
  try {
    const { messages } = req.body; // same Message[] you send to generateTherapyResponse

    if (!Array.isArray(messages) || messages.length === 0) {
      return res.status(400).json({ message: "messages array is required" });
    }

    const summary = await analyzeConversationForSuggestions(messages);

    res.json(summary);
  } catch (err) {
    console.error("Summary route error:", err);
    res.status(500).json({ message: "Failed to generate summary" });
  }
});


export default router;
