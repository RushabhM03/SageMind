/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable @typescript-eslint/no-unused-vars */
import { useState } from 'react';
import { useTherapy } from '../hooks/useTherapy';
import { Sun, CloudRain, Heart, TrendingUp, AlertCircle } from 'lucide-react';
import { motion } from 'framer-motion';

const MOOD_EMOJIS = ['😢', '😐', '🙂', '😊', '😄'];

export default function MoodTracker() {
  const [selectedMood, setSelectedMood] = useState<number>(3);
  const [note, setNote] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { logMood, moodHistory } = useTherapy();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSaving(true);

    try {
      // ✅ FIXED: Actually call logMood
      await logMood(selectedMood, note);
      
      // Reset form
      setNote('');
      setShowForm(false);
      
      // Success feedback (optional)
      console.log('✅ Mood saved:', { mood: selectedMood, note });
      
    } catch (err: any) {
      console.error('❌ Mood save failed:', err);
      setError(err?.response?.data?.message || 'Failed to save mood. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const avgMood = moodHistory.length 
    ? Math.round(moodHistory.reduce((sum, entry) => sum + entry.mood, 0) / moodHistory.length)
    : 3;

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 p-8 rounded-3xl text-white shadow-2xl"
    >
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-3">
          <Heart className="w-10 h-10" />
          <div>
            <h3 className="text-2xl font-bold">Daily Mood</h3>
            <p className="opacity-90">How are you feeling today?</p>
          </div>
        </div>
        <div className="flex items-center gap-2 bg-white/20 px-4 py-2 rounded-2xl backdrop-blur-sm">
          <TrendingUp className="w-5 h-5" />
          <span className="font-semibold">{MOOD_EMOJIS[avgMood - 1]} {avgMood}/5</span>
        </div>
      </div>

      {!showForm ? (
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => setShowForm(true)}
          className="w-full p-6 bg-white/20 backdrop-blur-xl rounded-2xl border border-white/30 hover:bg-white/30 transition-all flex items-center justify-center gap-3 text-lg font-semibold"
        >
          <Sun className="w-8 h-8" />
          Log Today's Mood
        </motion.button>
      ) : (
        <motion.form onSubmit={handleSubmit} className="space-y-4">
          {/* Mood Selection */}
          <div className="flex gap-2 justify-center">
            {[1, 2, 3, 4, 5].map((mood) => (
              <motion.button
                key={mood}
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.95 }}
                type="button"
                onClick={() => setSelectedMood(mood)}
                className={`w-20 h-20 rounded-2xl flex flex-col items-center justify-center p-4 transition-all shadow-xl ${
                  selectedMood === mood
                    ? 'bg-white/30 shadow-2xl scale-110 border-4 border-white/50'
                    : 'bg-white/10 hover:bg-white/20'
                }`}
              >
                <div className="text-3xl mb-1">{MOOD_EMOJIS[mood - 1]}</div>
                <div className="text-sm font-semibold">{mood}</div>
              </motion.button>
            ))}
          </div>
          
          {/* Note Input */}
          <input
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="What's influencing your mood today?"
            className="w-full p-4 bg-white/20 backdrop-blur-xl border border-white/30 rounded-2xl text-white placeholder-white/70 focus:ring-4 focus:ring-white/30 outline-none transition-all"
            maxLength={200}
          />
          
          {/* Error Message */}
          {error && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="bg-red-500/20 border border-red-400/50 text-red-100 p-3 rounded-xl flex items-center gap-2"
            >
              <AlertCircle className="w-5 h-5 flex-shrink-0" />
              <span className="text-sm">{error}</span>
            </motion.div>
          )}
          
          {/* Buttons - ✅ FIXED WHITE BUTTON */}
          <div className="flex gap-3 pt-2">
            <motion.button
              type="button"
              onClick={() => {
                setShowForm(false);
                setError(null);
              }}
              className="flex-1 p-4 bg-white/20 backdrop-blur-xl rounded-2xl border border-white/30 hover:bg-white/30 transition-all text-white font-medium"
              disabled={saving}
            >
              Cancel
            </motion.button>
            
            {/* ✅ FIXED: Added text-white + loading state */}
            <motion.button
              type="submit"
              disabled={saving}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="flex-1 p-4 bg-white text-indigo-600 rounded-2xl font-semibold shadow-xl hover:shadow-2xl transition-all flex items-center justify-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {saving ? (
                <>
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <Heart className="w-5 h-5" />
                  Save Mood
                </>
              )}
            </motion.button>
          </div>
        </motion.form>
      )}
    </motion.div>
  );
}
