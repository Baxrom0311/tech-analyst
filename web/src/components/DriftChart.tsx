'use client';

import React from 'react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
} from 'recharts';
import { AlertTriangle, CheckCircle2, Compass } from 'lucide-react';
import { TopicDriftEvent } from '@/lib/types';

interface DriftChartProps {
  driftEvents?: TopicDriftEvent[];
  topicAdherenceScore?: number;
}

export const DriftChart: React.FC<DriftChartProps> = ({
  driftEvents = [],
  topicAdherenceScore = 91.4,
}) => {
  // Transform events for Recharts
  const chartData = driftEvents.map((ev, index) => {
    const minute = typeof ev.timestampMs === 'number'
      ? Math.round(ev.timestampMs / 60000)
      : (index + 1) * 5;
    const score = Math.round(ev.relevanceScore * 100);
    return {
      minute: `${minute}-daq`,
      score,
      isOffTopic: ev.isOffTopic,
      segment: ev.currentSegment,
      reason: ev.driftReason || (ev.isOffTopic ? 'Mavzudan chetlashish' : 'Mavzu bo‘yicha'),
      topic: ev.expectedTopic,
    };
  });

  const offTopicCount = driftEvents.filter((d) => d.isOffTopic).length;

  return (
    <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 p-6 shadow-xs">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-6">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-2 rounded-xl bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400">
              <Compass className="w-5 h-5" />
            </span>
            <div>
              <h3 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">
                1. Mavzuga Muvofiqlik (Syllabus Drift) Grafigi
              </h3>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                O‘qituvchi nutqining tasdiqlangan sillabus va reja mavzusiga yaqinlik dinamikasi
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="px-3.5 py-1.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 text-right">
            <div className="text-[10px] uppercase font-semibold text-emerald-600 dark:text-emerald-400">
              Muvofiqlik Indeksi
            </div>
            <div className="text-lg font-bold text-emerald-700 dark:text-emerald-300">
              {topicAdherenceScore}%
            </div>
          </div>

          <div className={`px-3.5 py-1.5 rounded-xl border text-right ${
            offTopicCount > 0
              ? 'bg-amber-50 dark:bg-amber-950/50 border-amber-200 dark:border-amber-800'
              : 'bg-zinc-50 dark:bg-zinc-800/50 border-zinc-200 dark:border-zinc-700'
          }`}>
            <div className="text-[10px] uppercase font-semibold text-amber-600 dark:text-amber-400">
              Chetlashish
            </div>
            <div className="text-lg font-bold text-amber-700 dark:text-amber-300">
              {offTopicCount} ta voqea
            </div>
          </div>
        </div>
      </div>

      {/* Chart container */}
      <div className="h-64 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
            <defs>
              <linearGradient id="driftGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.4} />
                <stop offset="95%" stopColor="#3b82f6" stopOpacity={0.0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#374151" opacity={0.2} />
            <XAxis dataKey="minute" stroke="#9ca3af" fontSize={12} tickLine={false} />
            <YAxis domain={[0, 100]} stroke="#9ca3af" fontSize={12} tickLine={false} />
            <ReferenceLine
              y={65}
              stroke="#ef4444"
              strokeDasharray="4 4"
              label={{ value: "Chegara (65%)", fill: "#ef4444", fontSize: 11, position: 'insideTopLeft' }}
            />
            <Tooltip
              content={({ active, payload }) => {
                if (active && payload && payload.length) {
                  const data = payload[0].payload;
                  return (
                    <div className="bg-zinc-900 text-white p-3 rounded-xl shadow-xl border border-zinc-700 text-xs max-w-xs space-y-1.5">
                      <div className="flex items-center justify-between font-bold border-b border-zinc-800 pb-1">
                        <span>{data.minute}</span>
                        <span className={data.score < 65 ? 'text-red-400 font-bold' : 'text-emerald-400 font-bold'}>
                          {data.score}% Muvofiq
                        </span>
                      </div>
                      <p className="text-zinc-300 text-[11px] leading-snug">
                        <strong className="text-zinc-100">Kutilgan:</strong> {data.topic}
                      </p>
                      <p className="text-zinc-300 text-[11px] leading-snug">
                        <strong className="text-zinc-100">Mazmun:</strong> {data.segment}
                      </p>
                      {data.isOffTopic && (
                        <div className="pt-1 text-amber-300 font-semibold flex items-center gap-1">
                          <AlertTriangle className="w-3.5 h-3.5 text-amber-400" />
                          {data.reason}
                        </div>
                      )}
                    </div>
                  );
                }
                return null;
              }}
            />
            <Area
              type="monotone"
              dataKey="score"
              stroke="#2563eb"
              strokeWidth={2.5}
              fillOpacity={1}
              fill="url(#driftGradient)"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* Chetlashilgan daqiqalar ro'yxati */}
      <div className="mt-4 pt-4 border-t border-zinc-100 dark:border-zinc-800/80">
        <h4 className="text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-2 flex items-center gap-1.5">
          <AlertTriangle className="w-3.5 h-3.5 text-amber-500" />
          Qayd etilgan chetlashish zonalari:
        </h4>
        <div className="space-y-2">
          {driftEvents
            .filter((ev) => ev.isOffTopic)
            .map((ev) => (
              <div
                key={ev.id}
                className="p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/20 text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-2"
              >
                <div className="space-y-0.5">
                  <span className="font-semibold text-amber-900 dark:text-amber-200">
                    {Math.round(Number(ev.timestampMs) / 60000)}-daqiqa ({ev.driftReason || 'Mavzudan tashqari'})
                  </span>
                  <p className="text-zinc-600 dark:text-zinc-400 text-[11px]">
                    &quot;{ev.currentSegment}&quot;
                  </p>
                </div>
                <span className="text-[11px] font-bold px-2 py-0.5 rounded bg-red-100 dark:bg-red-950/60 text-red-700 dark:text-red-300 border border-red-200 dark:border-red-900 w-fit">
                  Score: {Math.round(ev.relevanceScore * 100)}%
                </span>
              </div>
            ))}
          {offTopicCount === 0 && (
            <p className="text-xs text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4" />
              Dars davomida jiddiy mavzudan chetlashish holatlari kuzatilmadi.
            </p>
          )}
        </div>
      </div>
    </div>
  );
};
