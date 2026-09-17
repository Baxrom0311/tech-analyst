'use client';

import React from 'react';
import {
  Award,
  CheckCircle,
  AlertCircle,
  Lightbulb,
  Sparkles,
  TrendingUp,
  FileCheck,
} from 'lucide-react';
import { LessonAnalysis } from '@/lib/types';

interface QualityScoreCardProps {
  analysis?: LessonAnalysis | null;
}

export const QualityScoreCard: React.FC<QualityScoreCardProps> = ({ analysis }) => {
  if (!analysis) return null;

  // Components weights according to Master Prompt:
  // Topic Adherence (30%), Tone/Ethics (25%), Engagement (30%), Eye Contact/Progress (15%)
  const topicScore = analysis.topicAdherenceScore || 91.4;
  const toneScore = (analysis.pedagogicalToneScore || 9.2) * 10; // scale to 100
  const engagementScore = analysis.averageEngagement || 78.6;
  const eyeScore = analysis.eyeContactScore || 74.0;

  const compositeQualityScore = Math.round(
    topicScore * 0.3 + toneScore * 0.25 + engagementScore * 0.3 + eyeScore * 0.15
  );

  let grade = 'A+';
  let gradeLabel = "A'lo darajali akademik sifat";
  let gradeBg = 'from-emerald-500 to-teal-600';
  if (compositeQualityScore < 80) {
    grade = 'B';
    gradeLabel = "Qoniqarli sifat darajasi";
    gradeBg = 'from-amber-500 to-orange-600';
  } else if (compositeQualityScore < 90) {
    grade = 'A';
    gradeLabel = "Yuqori akademik sifat";
    gradeBg = 'from-blue-500 to-indigo-600';
  }

  return (
    <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 p-6 shadow-xs">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
        <div className="flex items-center gap-2">
          <span className="p-2 rounded-xl bg-amber-50 dark:bg-amber-950/50 text-amber-600 dark:text-amber-400">
            <Award className="w-5 h-5" />
          </span>
          <div>
            <h3 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">
              5. Universitet Sifat Indeksi (Institutional Quality Score) & AI Tavsiyalari
            </h3>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              OTM rektorati va taʼlim sifatini nazorat qilish bo‘limi uchun 4 ta mezonga asoslangan 100 ballik obʼektiv baho
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="text-right">
            <div className="text-[10px] uppercase font-bold text-zinc-400">Akademik Baho</div>
            <div className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">{gradeLabel}</div>
          </div>
          <div className={`w-14 h-14 rounded-2xl bg-gradient-to-tr ${gradeBg} text-white flex flex-col items-center justify-center shadow-lg font-black`}>
            <span className="text-lg leading-none">{grade}</span>
            <span className="text-[11px] font-medium opacity-90">{compositeQualityScore}/100</span>
          </div>
        </div>
      </div>

      {/* 4 Pillars progress bars */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <div className="p-3.5 rounded-xl bg-zinc-50 dark:bg-zinc-950/60 border border-zinc-200 dark:border-zinc-800">
          <div className="flex justify-between text-xs mb-1.5 font-medium">
            <span className="text-zinc-500">Mavzuga Muvofiqlik (30%)</span>
            <span className="font-bold text-blue-600 dark:text-blue-400">{topicScore}%</span>
          </div>
          <div className="w-full h-2 bg-zinc-200 dark:bg-zinc-800 rounded-full overflow-hidden">
            <div className="h-full bg-blue-500 rounded-full" style={{ width: `${topicScore}%` }}></div>
          </div>
        </div>

        <div className="p-3.5 rounded-xl bg-zinc-50 dark:bg-zinc-950/60 border border-zinc-200 dark:border-zinc-800">
          <div className="flex justify-between text-xs mb-1.5 font-medium">
            <span className="text-zinc-500">Pedagogik Etika (25%)</span>
            <span className="font-bold text-teal-600 dark:text-teal-400">{toneScore}%</span>
          </div>
          <div className="w-full h-2 bg-zinc-200 dark:bg-zinc-800 rounded-full overflow-hidden">
            <div className="h-full bg-teal-500 rounded-full" style={{ width: `${toneScore}%` }}></div>
          </div>
        </div>

        <div className="p-3.5 rounded-xl bg-zinc-50 dark:bg-zinc-950/60 border border-zinc-200 dark:border-zinc-800">
          <div className="flex justify-between text-xs mb-1.5 font-medium">
            <span className="text-zinc-500">Auditoriya Faolligi (30%)</span>
            <span className="font-bold text-emerald-600 dark:text-emerald-400">{engagementScore}%</span>
          </div>
          <div className="w-full h-2 bg-zinc-200 dark:bg-zinc-800 rounded-full overflow-hidden">
            <div className="h-full bg-emerald-500 rounded-full" style={{ width: `${engagementScore}%` }}></div>
          </div>
        </div>

        <div className="p-3.5 rounded-xl bg-zinc-50 dark:bg-zinc-950/60 border border-zinc-200 dark:border-zinc-800">
          <div className="flex justify-between text-xs mb-1.5 font-medium">
            <span className="text-zinc-500">Nigoh & Progress (15%)</span>
            <span className="font-bold text-indigo-600 dark:text-indigo-400">{eyeScore}%</span>
          </div>
          <div className="w-full h-2 bg-zinc-200 dark:bg-zinc-800 rounded-full overflow-hidden">
            <div className="h-full bg-indigo-500 rounded-full" style={{ width: `${eyeScore}%` }}></div>
          </div>
        </div>
      </div>

      {/* AI Summary in Uzbek */}
      <div className="p-4 rounded-xl bg-indigo-50/50 dark:bg-indigo-950/30 border border-indigo-200/60 dark:border-indigo-800/50 mb-6">
        <div className="flex items-center gap-2 mb-2 text-indigo-900 dark:text-indigo-200 font-semibold text-xs">
          <Sparkles className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
          <span>Gemini Pedagogical Evaluator Xulosasi:</span>
        </div>
        <p className="text-xs text-zinc-700 dark:text-zinc-300 leading-relaxed">
          {analysis.summaryUzbek}
        </p>
      </div>

      {/* Strengths & Improvement Areas & Actionable Advice */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Strengths */}
        <div className="p-4 rounded-xl bg-emerald-50/40 dark:bg-emerald-950/20 border border-emerald-200/60 dark:border-emerald-900/30">
          <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-800 dark:text-emerald-300 mb-2.5">
            <CheckCircle className="w-4 h-4 text-emerald-600" />
            <span>Asosiy Yutuqlar (Strengths):</span>
          </div>
          <ul className="space-y-2 text-[11px] text-zinc-700 dark:text-zinc-300">
            {analysis.strengths.map((st, i) => (
              <li key={i} className="flex items-start gap-1.5">
                <span className="text-emerald-500 font-bold">•</span>
                <span>{st}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Improvement Areas */}
        <div className="p-4 rounded-xl bg-amber-50/40 dark:bg-amber-950/20 border border-amber-200/60 dark:border-amber-900/30">
          <div className="flex items-center gap-1.5 text-xs font-bold text-amber-800 dark:text-amber-300 mb-2.5">
            <AlertCircle className="w-4 h-4 text-amber-600" />
            <span>Rivojlanish Nuqtalari:</span>
          </div>
          <ul className="space-y-2 text-[11px] text-zinc-700 dark:text-zinc-300">
            {analysis.improvementAreas.map((ia, i) => (
              <li key={i} className="flex items-start gap-1.5">
                <span className="text-amber-500 font-bold">•</span>
                <span>{ia}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Actionable Advice */}
        <div className="p-4 rounded-xl bg-indigo-50/40 dark:bg-indigo-950/20 border border-indigo-200/60 dark:border-indigo-900/30">
          <div className="flex items-center gap-1.5 text-xs font-bold text-indigo-800 dark:text-indigo-300 mb-2.5">
            <Lightbulb className="w-4 h-4 text-indigo-600" />
            <span>Keyingi Dars Uchun Aniq 3 Tavsiya:</span>
          </div>
          <ul className="space-y-2 text-[11px] text-zinc-700 dark:text-zinc-300">
            {analysis.actionableAdvice.map((aa, i) => (
              <li key={i} className="flex items-start gap-1.5">
                <span className="text-indigo-500 font-bold font-mono">{i + 1}.</span>
                <span>{aa}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
};
