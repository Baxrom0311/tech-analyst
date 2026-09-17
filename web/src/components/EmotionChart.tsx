'use client';

import React from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import { Smile, AlertCircle, Sparkles, Frown, HelpCircle } from 'lucide-react';
import { AudienceEmotionMetric } from '@/lib/types';

interface EmotionChartProps {
  emotions?: AudienceEmotionMetric[];
}

export const EmotionChart: React.FC<EmotionChartProps> = ({ emotions = [] }) => {
  const chartData = emotions.map((em, index) => {
    const minute = typeof em.timestampMs === 'number'
      ? Math.round(em.timestampMs / 60000)
      : (index + 1) * 10;
    return {
      minute: `${minute}-daq`,
      focused: em.focusedPercent,
      bored: em.boredPercent,
      confused: em.confusedPercent,
      positive: em.positivePercent,
      overall: em.overallEngagement,
    };
  });

  // Calculate averages
  const avgFocused = emotions.length > 0
    ? Math.round(emotions.reduce((a, b) => a + b.focusedPercent, 0) / emotions.length)
    : 78;
  const avgBored = emotions.length > 0
    ? Math.round(emotions.reduce((a, b) => a + b.boredPercent, 0) / emotions.length)
    : 12;
  const avgConfused = emotions.length > 0
    ? Math.round(emotions.reduce((a, b) => a + b.confusedPercent, 0) / emotions.length)
    : 8;
  const avgPositive = emotions.length > 0
    ? Math.round(emotions.reduce((a, b) => a + b.positivePercent, 0) / emotions.length)
    : 77;

  return (
    <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 p-6 shadow-xs">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-6">
        <div className="flex items-center gap-2">
          <span className="p-2 rounded-xl bg-pink-50 dark:bg-pink-950/50 text-pink-600 dark:text-pink-400">
            <Smile className="w-5 h-5" />
          </span>
          <div>
            <h3 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">
              3. Talabalar Kayfiyati va Diqqati (Audience Emotion & Focus)
            </h3>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              Smart Glasses kamerasi orqali har 10–15 soniyada yuz ifodalari va nigoh orqali aniqlangan dinamika
            </p>
          </div>
        </div>

        <div className="grid grid-cols-4 gap-2 text-center text-xs">
          <div className="px-2.5 py-1.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800">
            <div className="text-[10px] text-emerald-600 dark:text-emerald-400 font-semibold">Diqqat</div>
            <div className="font-bold text-emerald-700 dark:text-emerald-300">{avgFocused}%</div>
          </div>
          <div className="px-2.5 py-1.5 rounded-lg bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800">
            <div className="text-[10px] text-blue-600 dark:text-blue-400 font-semibold">Ijobiy</div>
            <div className="font-bold text-blue-700 dark:text-blue-300">{avgPositive}%</div>
          </div>
          <div className="px-2.5 py-1.5 rounded-lg bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800">
            <div className="text-[10px] text-amber-600 dark:text-amber-400 font-semibold">Tushunmovchilik</div>
            <div className="font-bold text-amber-700 dark:text-amber-300">{avgConfused}%</div>
          </div>
          <div className="px-2.5 py-1.5 rounded-lg bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800">
            <div className="text-[10px] text-red-600 dark:text-red-400 font-semibold">Zerikish</div>
            <div className="font-bold text-red-700 dark:text-red-300">{avgBored}%</div>
          </div>
        </div>
      </div>

      {/* Recharts LineChart */}
      <div className="h-64 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#374151" opacity={0.2} />
            <XAxis dataKey="minute" stroke="#9ca3af" fontSize={12} tickLine={false} />
            <YAxis domain={[0, 100]} stroke="#9ca3af" fontSize={12} tickLine={false} />
            <Tooltip
              content={({ active, payload }) => {
                if (active && payload && payload.length) {
                  const d = payload[0].payload;
                  return (
                    <div className="bg-zinc-900 text-white p-3 rounded-xl shadow-xl border border-zinc-700 text-xs space-y-1">
                      <div className="font-bold border-b border-zinc-800 pb-1">{d.minute} holati:</div>
                      <div className="text-emerald-400 flex justify-between gap-4">
                        <span>Diqqat qaratgan:</span> <strong>{d.focused}%</strong>
                      </div>
                      <div className="text-blue-400 flex justify-between gap-4">
                        <span>Ijobiy munosabat:</span> <strong>{d.positive}%</strong>
                      </div>
                      <div className="text-amber-400 flex justify-between gap-4">
                        <span>Tushunmovchilik:</span> <strong>{d.confused}%</strong>
                      </div>
                      <div className="text-red-400 flex justify-between gap-4">
                        <span>Zerikish:</span> <strong>{d.bored}%</strong>
                      </div>
                    </div>
                  );
                }
                return null;
              }}
            />
            <Legend
              formatter={(value) => {
                const labels: Record<string, string> = {
                  focused: 'Diqqat (Focused)',
                  positive: 'Ijobiy (Positive)',
                  confused: 'Tushunmovchilik (Confused)',
                  bored: 'Zerikish (Bored)',
                };
                return <span className="text-xs text-zinc-600 dark:text-zinc-300">{labels[value] || value}</span>;
              }}
            />
            <Line type="monotone" dataKey="focused" stroke="#10b981" strokeWidth={2.5} dot={{ r: 3 }} />
            <Line type="monotone" dataKey="positive" stroke="#3b82f6" strokeWidth={2} dot={{ r: 3 }} />
            <Line type="monotone" dataKey="confused" stroke="#f59e0b" strokeWidth={2} strokeDasharray="3 3" dot={{ r: 3 }} />
            <Line type="monotone" dataKey="bored" stroke="#ef4444" strokeWidth={2} strokeDasharray="4 4" dot={{ r: 3 }} />
          </LineChart>
        </ResponsiveContainer>
      </div>

      <div className="mt-4 pt-4 border-t border-zinc-100 dark:border-zinc-800/80 grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
        <div className="p-3 rounded-xl bg-amber-50/60 dark:bg-amber-950/30 border border-amber-200/60 dark:border-amber-900/40 text-amber-900 dark:text-amber-200 flex items-start gap-2">
          <HelpCircle className="w-4 h-4 text-amber-500 mt-0.5 shrink-0" />
          <span>
            <strong>25-daqiqa (Node Splitting formulasi):</strong> Talabalarning 13% ida tushunmovchilik paydo bo‘ldi. AI ko‘zoynak orqali o‘qituvchiga oddiy raqamlar bilan misol ko‘rsatishni pichirladi.
          </span>
        </div>

        <div className="p-3 rounded-xl bg-red-50/60 dark:bg-red-950/30 border border-red-200/60 dark:border-red-900/40 text-red-900 dark:text-red-200 flex items-start gap-2">
          <Frown className="w-4 h-4 text-red-500 mt-0.5 shrink-0" />
          <span>
            <strong>35-daqiqa (Kognitiv charchoq cho‘qqisi):</strong> Zerikish 24% ga ko‘tarildi. O‘qituvchi o‘z vaqtida 2 daqiqalik savol-javob o‘tkazib, diqqatni yana 84% ga qaytardi.
          </span>
        </div>
      </div>
    </div>
  );
};
