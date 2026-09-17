'use client';

import React, { useState } from 'react';
import { FileText, Search, User, HelpCircle, AlertTriangle } from 'lucide-react';
import { LessonTranscript } from '@/lib/types';

interface TranscriptViewerProps {
  transcripts?: LessonTranscript[];
}

export const TranscriptViewer: React.FC<TranscriptViewerProps> = ({ transcripts = [] }) => {
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<'all' | 'questions' | 'professor' | 'student'>('all');

  const filtered = transcripts.filter((t) => {
    const matchesSearch = t.text.toLowerCase().includes(search.toLowerCase());
    if (!matchesSearch) return false;
    if (filter === 'questions') return t.isQuestion;
    if (filter === 'professor') return t.speaker === 'PROFESSOR';
    if (filter === 'student') return t.speaker === 'STUDENT';
    return true;
  });

  const formatTimestamp = (ms: number | string) => {
    const num = Number(ms);
    const totalSecs = Math.floor(num / 1000);
    const mins = Math.floor(totalSecs / 60);
    const secs = totalSecs % 60;
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  return (
    <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 p-6 shadow-xs">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-4">
        <div className="flex items-center gap-2">
          <span className="p-2 rounded-xl bg-sky-50 dark:bg-sky-950/50 text-sky-600 dark:text-sky-400">
            <FileText className="w-5 h-5" />
          </span>
          <div>
            <h3 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">
              Dars Transkripti va Savol-Javoblar (STT Whisper)
            </h3>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              Dars davomida o‘zbek tilida so‘zlangan nutqning avtomatik transkripti va semantik belgilari
            </p>
          </div>
        </div>

        {/* Filter buttons */}
        <div className="flex flex-wrap items-center gap-1.5 text-xs">
          <button
            type="button"
            onClick={() => setFilter('all')}
            className={`px-2.5 py-1 rounded-md transition-colors ${
              filter === 'all'
                ? 'bg-zinc-900 text-white dark:bg-white dark:text-zinc-900 font-semibold'
                : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400'
            }`}
          >
            Barchasi ({transcripts.length})
          </button>
          <button
            type="button"
            onClick={() => setFilter('questions')}
            className={`px-2.5 py-1 rounded-md transition-colors ${
              filter === 'questions'
                ? 'bg-amber-600 text-white font-semibold'
                : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400'
            }`}
          >
            Savollar
          </button>
          <button
            type="button"
            onClick={() => setFilter('professor')}
            className={`px-2.5 py-1 rounded-md transition-colors ${
              filter === 'professor'
                ? 'bg-blue-600 text-white font-semibold'
                : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400'
            }`}
          >
            Professor
          </button>
          <button
            type="button"
            onClick={() => setFilter('student')}
            className={`px-2.5 py-1 rounded-md transition-colors ${
              filter === 'student'
                ? 'bg-emerald-600 text-white font-semibold'
                : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400'
            }`}
          >
            Talabalar
          </button>
        </div>
      </div>

      {/* Search Input */}
      <div className="relative mb-4">
        <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Transkript bo‘yicha so‘z yoki mavzu qidirish..."
          className="w-full pl-9 pr-4 py-2 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500"
        />
      </div>

      {/* Transcript Items scroll container */}
      <div className="max-h-72 overflow-y-auto space-y-2.5 pr-2">
        {filtered.map((item) => {
          const isProf = item.speaker === 'PROFESSOR';
          const isOffTopicCandidate = item.text.toLowerCase().includes('futbol') || item.text.toLowerCase().includes('stadion');

          return (
            <div
              key={item.id}
              className={`p-3 rounded-xl border text-xs transition-colors ${
                isOffTopicCandidate
                  ? 'bg-amber-500/10 border-amber-500/30'
                  : isProf
                  ? 'bg-zinc-50 dark:bg-zinc-950/40 border-zinc-200/80 dark:border-zinc-800'
                  : 'bg-indigo-50/40 dark:bg-indigo-950/20 border-indigo-200/60 dark:border-indigo-900/40'
              }`}
            >
              <div className="flex items-center justify-between mb-1">
                <div className="flex items-center gap-1.5">
                  <span
                    className={`font-bold ${
                      isProf ? 'text-zinc-800 dark:text-zinc-200' : 'text-indigo-600 dark:text-indigo-400'
                    }`}
                  >
                    {isProf ? 'Professor (Anvar K.)' : 'Talaba'}
                  </span>
                  {item.isQuestion && (
                    <span className="flex items-center gap-0.5 text-[10px] font-semibold px-1.5 py-0.2 rounded bg-amber-100 dark:bg-amber-950 text-amber-700 dark:text-amber-300">
                      <HelpCircle className="w-3 h-3" /> Savol
                    </span>
                  )}
                  {isOffTopicCandidate && (
                    <span className="flex items-center gap-0.5 text-[10px] font-semibold px-1.5 py-0.2 rounded bg-red-100 dark:bg-red-950 text-red-700 dark:text-red-300">
                      <AlertTriangle className="w-3 h-3" /> Mavzudan chetlashish
                    </span>
                  )}
                </div>
                <span className="text-[10px] font-mono text-zinc-400">
                  {formatTimestamp(item.timestampMs)}
                </span>
              </div>
              <p className="text-zinc-700 dark:text-zinc-300 leading-relaxed pl-1">
                {item.text}
              </p>
            </div>
          );
        })}

        {filtered.length === 0 && (
          <div className="py-8 text-center text-xs text-zinc-500">
            Hech qanday transkript qaydi topilmadi.
          </div>
        )}
      </div>
    </div>
  );
};
