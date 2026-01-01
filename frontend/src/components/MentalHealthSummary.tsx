/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState, useEffect } from 'react';
import { useTherapyContext } from '../context/TherapyProvider';
import { Brain, Heart, Sun, Zap } from 'lucide-react'; // ✅ Used icons only
import { motion } from 'framer-motion';
import { useAuth } from '../hooks/useAuth';

interface Suggestion {
  title: string;
  description: string;
  icon: React.ReactNode;
  action: string;
  color: string;
  priority: 'high' | 'medium' | 'low';
}

export default function MentalHealthSummary() {
  const { messages } = useTherapyContext();
  const { user, tokenValid } = useAuth();
  const [analyzing, setAnalyzing] = useState(false);
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [moodTrend, setMoodTrend] = useState<'very_low' | 'low' | 'mixed' | 'stable' | 'positive'>('mixed');

  // ✅ Generate fallback on mount
  useEffect(() => {
    setSuggestions(generateDefaultSuggestions());
  }, []);

  const analyzeChatHistory = async () => {
    console.log('🔍 ANALYZE BUTTON CLICKED!');
    console.log('User:', user ? 'EXISTS' : 'NULL');
    console.log('Token valid:', tokenValid);
    
    setAnalyzing(true);
    try {
      const lastMessages = messages.slice(-20);

      // ✅ ALWAYS try local analysis first (works instantly)
      const localSummary = analyzeMessagesLocally(lastMessages);
      setSuggestions(localSummary.suggestions);
      setMoodTrend(localSummary.moodTrend);

      // ✅ ONLY call API if authenticated
      if (user && tokenValid) {
        console.log('🚀 Calling API...');
        const token = localStorage.getItem('token');
        if (!token) throw new Error('No token in localStorage');

        const response = await fetch('/api/therapy/summary', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`, // ✅ FIXED: from localStorage
          },
          body: JSON.stringify({ messages: lastMessages }),
        });

        if (!response.ok) {
          console.warn('API failed, using local:', response.status);
          return; // ✅ Keep local analysis
        }

        const data = await response.json();
        console.log('✅ API Success:', data);
        
        if (data?.suggestions && Array.isArray(data.suggestions)) {
          setSuggestions(data.suggestions.map((s: any) => ({
            title: s.title || 'Unnamed suggestion',
            description: s.description || 'No description',
            icon: <Sun className="w-6 h-6" />,
            action: 'Try now',
            color: getPriorityColor(s.priority || 'medium'),
            priority: s.priority || 'medium',
          })));
          setMoodTrend(data.moodTrend || 'mixed');
        }
      } else {
        console.log('⚠️ No auth - using local analysis');
      }
    } catch (error) {
      console.error('Analysis failed:', error);
      // ✅ Keep local analysis even if API fails
    } finally {
      setAnalyzing(false);
    }
  };

  // ✅ LOCAL ANALYSIS - Always works!
  const analyzeMessagesLocally = (messages: any[]) => {
    const text = messages.map((m: any) => m.content.toLowerCase()).join(' ');
    
    const stressKeywords = ['stress', 'anxious', 'worried', 'overwhelmed', 'sad', 'down', 'tired'];
    const positiveKeywords = ['happy', 'good', 'great', 'excited', 'calm', 'peace'];
    
    const stressScore = stressKeywords.filter(kw => text.includes(kw)).length;
    const positiveScore = positiveKeywords.filter(kw => text.includes(kw)).length;
    
    let moodTrend: any = 'mixed';
    let baseSuggestions: Suggestion[] = [];
    
    if (stressScore > positiveScore || stressScore > 0) {
      moodTrend = 'low';
      baseSuggestions = [
        { title: '4-7-8 Breathing', description: 'Inhale 4s, hold 7s, exhale 8s x4', icon: <Sun className="w-6 h-6" />, action: 'Start', color: 'from-orange-400 to-orange-500', priority: 'high' },
        { title: '5-4-3-2-1 Grounding', description: '5 things you see, 4 you touch...', icon: <Zap className="w-6 h-6" />, action: 'Ground', color: 'from-emerald-400 to-emerald-500', priority: 'medium' },
      ];
    } else {
      moodTrend = positiveScore > 0 ? 'positive' : 'stable';
      baseSuggestions = [
        { title: 'Gratitude Practice', description: 'Write 3 things you\'re thankful for', icon: <Heart className="w-6 h-6" />, action: 'Write', color: 'from-emerald-400 to-emerald-500', priority: 'medium' },
      ];
    }
    
    // Always 3 suggestions
    baseSuggestions.push({ 
      title: '10min Walk', 
      description: 'Fresh air boosts serotonin', 
      icon: <Zap className="w-6 h-6" />, 
      action: 'Walk', 
      color: 'from-blue-400 to-blue-500', 
      priority: 'low' 
    });
    
    return { moodTrend, suggestions: baseSuggestions };
  };

  // ✅ ALL HELPER FUNCTIONS
  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'from-orange-400 to-orange-500';
      case 'medium': return 'from-emerald-400 to-emerald-500';
      default: return 'from-blue-400 to-blue-500';
    }
  };

  const generateDefaultSuggestions = (): Suggestion[] => [
    {
      title: '4-7-8 Breathing',
      description: 'Inhale 4s, hold 7s, exhale 8s. Repeat 4x.',
      icon: <Sun className="w-6 h-6" />,
      action: 'Start now',
      color: 'from-orange-400 to-orange-500',
      priority: 'high'
    },
    {
      title: '5-4-3-2-1 Grounding',
      description: 'Name 5 things you see, 4 you can touch, 3 you hear...',
      icon: <Zap className="w-6 h-6" />,
      action: 'Ground yourself',
      color: 'from-emerald-400 to-emerald-500',
      priority: 'medium'
    },
    {
      title: 'Gratitude Note',
      description: 'Write 1 thing you\'re grateful for today.',
      icon: <Heart className="w-6 h-6" />,
      action: 'Write now',
      color: 'from-blue-400 to-blue-500',
      priority: 'low'
    }
  ];

  const getMoodLabel = () => {
    const labels: Record<string, string> = {
      very_low: 'Very Low',
      low: 'Low', 
      mixed: 'Mixed',
      stable: 'Stable',
      positive: 'Positive'
    };
    return labels[moodTrend] || 'Mixed';
  };

  const getMoodColor = (trend: string) => {
    switch (trend) {
      case 'positive': return 'bg-emerald-50 border-emerald-200';
      case 'stable': return 'bg-blue-50 border-blue-200';
      case 'mixed': return 'bg-yellow-50 border-yellow-200';
      case 'low': return 'bg-orange-50 border-orange-200';
      default: return 'bg-gray-50 border-gray-200';
    }
  };

  const getMoodBadgeClass = (trend: string) => {
    switch (trend) {
      case 'positive': return 'bg-emerald-100 text-emerald-800';
      case 'stable': return 'bg-blue-100 text-blue-800';
      case 'mixed': return 'bg-yellow-100 text-yellow-800';
      case 'low': return 'bg-orange-100 text-orange-800';
      case 'very_low': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white/80 backdrop-blur-xl rounded-3xl p-6 shadow-2xl border border-white/50 space-y-6 max-h-[500px] overflow-y-auto scrollbar-hide"
    >
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Brain className="w-8 h-8 text-purple-500" />
          <div>
            <h3 className="text-xl font-bold bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text text-transparent">
              Health Insights
            </h3>
            <p className="text-sm text-gray-600">
              {messages.length} recent messages analyzed
            </p>
          </div>
        </div>
        <motion.button
          onClick={analyzeChatHistory}
          disabled={analyzing}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          className="px-4 py-2 text-sm bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-xl font-semibold shadow-lg hover:from-purple-600 hover:to-pink-600 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center gap-2"
        >
          {analyzing ? (
            <>
              <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              Analyzing...
            </>
          ) : (
            '🔍 Get Insights'
          )}
        </motion.button>
      </div>

      {/* Mood Trend */}
      <div className={`p-4 rounded-2xl border shadow-sm ${getMoodColor(moodTrend)}`}>
        <div className="flex items-center justify-between">
          <span className="text-sm font-semibold text-gray-700">Current Mood Trend</span>
          <div className={`px-3 py-1 rounded-full text-xs font-bold shadow-sm ${getMoodBadgeClass(moodTrend)}`}>
            {getMoodLabel()}
          </div>
        </div>
      </div>

      {/* Suggestions */}
      <div className="space-y-3">
        <h4 className="text-sm font-semibold text-gray-700 uppercase tracking-wide flex items-center gap-2">
          <Heart className="w-4 h-4" />
          Actionable Steps
        </h4>
        <div className="grid grid-cols-1 gap-3">
          {suggestions.map((suggestion, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.1 }}
              className="p-4 rounded-2xl border bg-white/50 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all group cursor-pointer border-gray-200 hover:border-purple-200"
            >
              <div className="flex items-start gap-3">
                <div className={`p-2 rounded-xl shadow-sm ${suggestion.color} group-hover:scale-105 transition-transform`}>
                  {suggestion.icon}
                </div>
                <div className="flex-1 min-w-0">
                  <h5 className="font-bold text-gray-900 text-sm mb-1 leading-tight">{suggestion.title}</h5>
                  <p className="text-xs text-gray-600 mb-3 leading-relaxed">{suggestion.description}</p>
                  <div className="flex items-center justify-between">
                    <span className={`text-xs font-semibold px-2 py-1 rounded-full shadow-sm ${
                      suggestion.priority === 'high' ? 'bg-orange-100 text-orange-800' :
                      suggestion.priority === 'medium' ? 'bg-emerald-100 text-emerald-800' : 
                      'bg-blue-100 text-blue-800'
                    }`}>
                      {suggestion.priority.toUpperCase()}
                    </span>
                    <button className="text-xs text-purple-600 font-semibold hover:text-purple-700 underline-offset-2 group-hover:underline transition-all">
                      {suggestion.action}
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </motion.div>
  );
}
