/* eslint-disable @typescript-eslint/no-unused-vars */
import { useEffect } from "react";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  Area,
  CartesianGrid,
} from "recharts";
import { useTherapy } from "../hooks/useTherapy";
import { Calendar, TrendingUpDown } from "lucide-react";
import { motion } from "framer-motion";

interface ChartDataPoint {
  date: string;
  mood: number;
  fullDate: Date;
}

export default function MoodAnalytics() {
  const { moodHistory, fetchMoodHistory } = useTherapy();

  // Transform data for Recharts
  const chartData: ChartDataPoint[] = moodHistory
    .slice(-14) // Last 14 days max
    .map((entry) => {
      const date = new Date(entry.date);
      return {
        date: date.toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
        }),
        mood: entry.mood,
        fullDate: date,
      };
    })
    .sort((a, b) => a.fullDate.getTime() - b.fullDate.getTime());

  const avgMood = moodHistory.length
    ? Math.round(
        moodHistory.reduce((sum, entry) => sum + entry.mood, 0) /
          moodHistory.length
      )
    : 0;

  console.log("📊 Chart data:", chartData);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="w-full bg-white/70 backdrop-blur-xl rounded-3xl p-8 shadow-2xl border border-white/50 space-y-6" // ✅ Removed fixed height + space-y-6
    >
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Calendar className="w-8 h-8 text-indigo-500" />
          <h3 className="text-2xl font-bold bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text text-transparent">
            Mood Trends
          </h3>
        </div>
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={fetchMoodHistory}
          className="px-4 py-2 text-sm bg-indigo-100 hover:bg-indigo-200 text-indigo-700 rounded-xl font-medium shadow-md hover:shadow-lg transition-all border border-indigo-200 whitespace-nowrap"
        >
          Refresh Data
        </motion.button>
      </div>

      {/* ✅ CHART (Top - Takes available space) */}
      {moodHistory.length === 0 ? (
        <div className="h-80 flex flex-col items-center justify-center text-gray-500 py-12 rounded-2xl bg-gradient-to-b from-gray-50 to-gray-100">
          <TrendingUpDown className="w-20 h-20 mb-6 opacity-40 animate-pulse" />
          <motion.div 
            animate={{ scale: [1, 1.05, 1] }}
            transition={{ duration: 2, repeat: Infinity }}
            className="text-4xl font-black text-gray-300 mb-4"
          >
            📊
          </motion.div>
          <p className="text-xl font-semibold text-gray-700 mb-2">No mood data yet</p>
          <p className="text-lg text-gray-500 max-w-md text-center">
            Log your first mood entry using the tracker to see your trends appear here
          </p>
        </div>
      ) : (
        <div className="h-80 flex-shrink-0"> {/* ✅ Fixed chart height */}
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartData} margin={{ top: 10, right: 20, left: 0, bottom: 0 }} style={{ fontFamily: 'system-ui, sans-serif' }}>
              <defs>
                <linearGradient id="moodGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#10b981" stopOpacity={0.4} />
                  <stop offset="100%" stopColor="#10b981" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="#f1f5f9"
                vertical={false}
              />
              <XAxis
                dataKey="date"
                axisLine={false}
                tickLine={false}
                tickMargin={8}
                tick={{ fontSize: 12, fill: "#6b7280" }}
              />
              <YAxis
                domain={[1, 5]}
                axisLine={false}
                tickLine={false}
                tickMargin={8}
                tick={{ fontSize: 12, fill: "#6b7280" }}
                ticks={[1, 2, 3, 4, 5]}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: "white",
                  border: "1px solid #e5e7eb",
                  borderRadius: "12px",
                  boxShadow: "0 20px 40px rgba(0,0,0,0.15)",
                  fontSize: "14px",
                }}
              />
              <Line
                type="monotone"
                dataKey="mood"
                stroke="#10b981"
                strokeWidth={4}
                dot={{
                  fill: "#10b981",
                  strokeWidth: 3,
                  r: 6,
                  stroke: "#fff"
                }}
                activeDot={{
                  r: 10,
                  stroke: "#10b981",
                  strokeWidth: 4,
                  fill: "white",
                }}
              />
              <Area
                type="monotone"
                dataKey="mood"
                stroke="none"
                fillOpacity={1}
                fill="url(#moodGradient)"
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* ✅ FULL-WIDTH AVERAGE MOOD CARD (Below Chart) */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="w-full p-6 bg-gradient-to-br from-emerald-50 via-emerald-100/50 to-emerald-50 rounded-3xl border border-emerald-200/60 shadow-2xl backdrop-blur-xl hover:shadow-3xl hover:-translate-y-0.5 transition-all duration-300"
      >
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-4">
            <motion.div 
              animate={{ rotate: [0, 360] }}
              transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
              className="p-3 bg-gradient-to-r from-emerald-500 to-emerald-600 rounded-2xl shadow-xl flex-shrink-0"
            >
              <svg className="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z" clipRule="evenodd" />
              </svg>
            </motion.div>
            <div>
              <h4 className="text-xl font-bold bg-gradient-to-r from-emerald-900 to-emerald-700 bg-clip-text text-transparent mb-1">
                Average Mood
              </h4>
              <p className="text-sm text-emerald-700 font-medium">
                {moodHistory.length} mood entries tracked
              </p>
            </div>
          </div>
          
          <div className="text-right">
            <div className="text-4xl font-black bg-gradient-to-r from-emerald-500 via-emerald-600 to-emerald-700 text-white px-6 py-3 rounded-2xl shadow-2xl mb-2">
              {avgMood}
              <span className="text-xl font-normal">/5</span>
            </div>
            <div className="flex items-center justify-center gap-1 text-xs text-emerald-600 font-semibold">
              <div className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse" />
              {(avgMood / 5 * 100).toFixed(0)}% of optimal
            </div>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs font-medium text-emerald-700">
            <span>Very Low</span>
            <span>Excellent</span>
          </div>
          <div className="w-full bg-emerald-200/60 rounded-2xl h-4 shadow-inner overflow-hidden">
            <motion.div 
              initial={{ width: 0 }}
              animate={{ width: `${(avgMood / 5) * 100}%` }}
              transition={{ duration: 1, ease: "easeOut" }}
              className="h-4 bg-gradient-to-r from-emerald-400 via-emerald-500 to-emerald-600 rounded-2xl shadow-lg relative overflow-hidden"
            >
              <div className="absolute inset-0 bg-gradient-to-r from-emerald-500/30 animate-shimmer bg-[length:200%_100%]"></div>
            </motion.div>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}
