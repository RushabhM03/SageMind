/* eslint-disable @typescript-eslint/no-unused-vars */
import { useState, useEffect } from "react";
import { useAuth } from "./hooks/useAuth";
import NewChatInterface from "./components/NewChatInterface"; // ✅ ADDED
import ActiveChatInterface from "./components/ActiveChatInterface";
import ChatHistory from "./components/ChatHistory"; // ✅ ADDED
import MoodTracker from "./components/MoodTracker";
import MoodAnalytics from "./components/MoodAnalytics";
import LoginModal from "./components/LoginModal";
import MentalHealthSummary from "./components/MentalHealthSummary"; 
import { Heart, Shield } from "lucide-react"; // ✅ MessageSquare ADDED
import { motion } from "framer-motion";
import { useTherapyContext } from "./context/TherapyProvider";
import MentalHealthNews from "./components/MentalHealthNews";
import CalmMusicCard from "./components/MusicPlayer";

function App() {
  const { loadConversations } = useTherapyContext();
  const [showAuth, setShowAuth] = useState(true);
  const [isLogin, setIsLogin] = useState(true);
  const {
    user,
    login,
    register,
    logout,
    loading: authLoading,
    isAuthenticated,
  } = useAuth();
  const [activeTab, setActiveTab] = useState<
    "new-chat" | "active-chat" | "history"
  >("active-chat");
  const [currentConversationId, setCurrentConversationId] = useState<
    string | null
  >(null);
  // ✅ NEW: Tab state for Chat/History

  // ✅ NEW: Load conversations when user logs in
  useEffect(() => {
    if (user) {
      loadConversations();
    }
  }, [user, loadConversations]);

  if (authLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-400 via-pink-400 to-red-400 flex items-center justify-center">
        <div className="text-white text-2xl font-bold animate-pulse">
          Loading SageMind...
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <LoginModal
        isLogin={isLogin}
        onClose={() => setShowAuth(false)}
        onLogin={async (email, password) => {
          await login(email, password);
          setShowAuth(false);
        }}
        onRegister={async (email, password, name) => {
          await register(email, password, name);
          setShowAuth(false);
        }}
        onToggle={() => setIsLogin(!isLogin)}
      />
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-purple-50 to-pink-50">
      {/* Header */}
      <motion.header
        initial={{ y: -100 }}
        animate={{ y: 0 }}
        className="bg-white/80 backdrop-blur-xl sticky top-0 z-50 border-b border-white/50 shadow-sm"
      >
        <div className="max-w-6xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-gradient-to-r from-purple-500 to-pink-500 rounded-2xl shadow-lg">
                <Heart className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-black bg-gradient-to-r from-gray-900 via-purple-900 to-pink-900 bg-clip-text text-transparent">
                  SageMind
                </h1>
                <p className="text-sm text-gray-600">
                  AI Mental Health Companion
                </p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <span className="text-sm text-gray-700">
                Welcome, {user?.name}
              </span>
              <button
                onClick={() => {
                  logout();
                  setShowAuth(true);
                }}
                className="px-4 py-2 text-sm bg-red-100 text-red-700 rounded-xl hover:bg-red-200 transition-all flex items-center gap-2"
              >
                <Shield className="w-4 h-4" />
                Logout
              </button>
            </div>
          </div>
        </div>
      </motion.header>

      <main className="max-w-6xl mx-auto px-6 py-12">
        <div className="grid lg:grid-cols-2 gap-8 items-start">
          <div className="space-y-8">
            {/* ✅ FADE-IN TABS - NO UNDERLINE */}
            <div className="bg-gradient-to-r from-white/70 via-white/90 to-white/70 backdrop-blur-xl rounded-3xl p-2 shadow-2xl mb-6 border border-white/60 overflow-hidden">
              <div className="flex gap-1">
                {/* New Chat */}
                <motion.button
                  onClick={() => setActiveTab("new-chat")}
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{
                    opacity: activeTab === "new-chat" ? 1 : 0.6,
                    scale: activeTab === "new-chat" ? 1.05 : 1,
                  }}
                  transition={{ duration: 0.3, ease: "easeOut" }}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className="flex-1 py-5 px-6 rounded-2xl font-bold text-sm relative z-10 backdrop-blur-xl shadow-lg border border-white/50 transition-all duration-1500"
                  style={{
                    background:
                      activeTab === "new-chat"
                        ? "linear-gradient(135deg, rgba(168, 85, 247, 0.95) 0%, rgba(236, 72, 153, 0.95) 100%)"
                        : "linear-gradient(135deg, rgba(255, 255, 255, 0.8) 0%, rgba(248, 250, 252, 0.9) 100%)",
                    color: activeTab === "new-chat" ? "white" : "#64748b",
                  }}
                >
                  ➕ New Chat
                </motion.button>

                {/* Active Chat */}
                <motion.button
                  data-tab="active-chat" // ✅ Add this
                  onClick={() => setActiveTab("active-chat")}
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{
                    opacity: activeTab === "active-chat" ? 1 : 0.6,
                    scale: activeTab === "active-chat" ? 1.05 : 1,
                  }}
                  transition={{ duration: 0.3, ease: "easeOut" }}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className="flex-1 py-5 px-6 rounded-2xl font-bold text-sm relative z-10 backdrop-blur-xl shadow-lg border border-white/50 transition-all duration-1500"
                  style={{
                    background:
                      activeTab === "active-chat"
                        ? "linear-gradient(135deg, rgba(168, 85, 247, 0.95) 0%, rgba(236, 72, 153, 0.95) 100%)"
                        : "linear-gradient(135deg, rgba(255, 255, 255, 0.8) 0%, rgba(248, 250, 252, 0.9) 100%)",
                    color: activeTab === "active-chat" ? "white" : "#64748b",
                  }}
                >
                  💬 Active Chat
                </motion.button>

                {/* History */}
                <motion.button
                  onClick={() => setActiveTab("history")}
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{
                    opacity: activeTab === "history" ? 1 : 0.6,
                    scale: activeTab === "history" ? 1.05 : 1,
                  }}
                  transition={{ duration: 0.3, ease: "easeOut" }}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className="flex-1 py-5 px-6 rounded-2xl font-bold text-sm relative z-10 backdrop-blur-xl shadow-lg border border-white/50 transition-all duration-1500"
                  style={{
                    background:
                      activeTab === "history"
                        ? "linear-gradient(135deg, rgba(168, 85, 247, 0.95) 0%, rgba(236, 72, 153, 0.95) 100%)"
                        : "linear-gradient(135deg, rgba(255, 255, 255, 0.8) 0%, rgba(248, 250, 252, 0.9) 100%)",
                    color: activeTab === "history" ? "white" : "#64748b",
                  }}
                >
                  📚 History
                </motion.button>
              </div>
            </div>

            <div className={activeTab==="active-chat" ? "h-170" : "h-110"}>
              {activeTab === "new-chat" && (
                <div className="h-full rounded-3xl shadow-2xl border border-gray-200 bg-white overflow-hidden">
                  <NewChatInterface />
                </div>
              )}
              {activeTab === "active-chat" && (
                <div className="h-full rounded-3xl shadow-2xl border border-gray-200 bg-white overflow-hidden">
                  <ActiveChatInterface />
                </div>
              )}
              {activeTab === "history" && (
                <div className="h-full rounded-3xl shadow-2xl border border-gray-200 bg-white overflow-hidden">
                  <ChatHistory />
                </div>
              )}
            </div>
            <MentalHealthSummary />

            <CalmMusicCard />
          </div>

          {/* Mood & Analytics */}
          <div className="space-y-8">
            <MoodTracker />
            <MoodAnalytics />
            <MentalHealthNews />
          </div>
        </div>
      </main>
    </div>
  );
}

export default App;
