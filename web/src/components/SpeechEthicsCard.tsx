'use client';

import React from 'react';
import { Mic, HeartPulse, ShieldCheck, Gauge, Award, Volume2 } from 'lucide-react';
import { VocalToneMetric } from '@/lib/types';

interface SpeechEthicsCardProps {
  toneMetrics?: VocalToneMetric[];
  pedagogicalToneScore?: number;
}

export const SpeechEthicsCard: React.FC<SpeechEthicsCardProps> = ({
  toneMetrics = [],
  pedagogicalToneScore = 9.2,
}) => {
  const avgWpm = toneMetrics.length > 0
    ? Math.round(toneMetrics.reduce((a, b) => a + b.wordsPerMinute, 0) / toneMetrics.length)
    : 140;

  const avgEthics = toneMetrics.length > 0
    ? Math.round((toneMetrics.reduce((a, b) => a + b.ethicsCompliance, 0) / toneMetrics.length) * 100)
    : 97;

  // WPM state determination (ideal is 120-150 wpm)
  let wpmStatus = { label: 'Optimal me’yor', color: 'text-emerald-600 dark:text-emerald-400', badge: 'bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300' };
  if (avgWpm > 160) {
    wpmStatus = { label: 'Tezlashgan (Rushed)', color: 'text-amber-600 dark:text-amber-400', badge: 'bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300' };
  } else if (avgWpm < 110) {
    wpmStatus = { label: 'Sust / Monoton', color: 'text-blue-600 dark:text-blue-400', badge: 'bg-blue-100 dark:bg-blue-950 text-blue-800 dark:text-blue-300' };
  }

  return (
    <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 p-6 shadow-xs">
      <div className="flex items-center gap-2 mb-6">
        <span className="p-2 rounded-xl bg-teal-50 dark:bg-teal-950/50 text-teal-600 dark:text-teal-400">
          <Mic className="w-5 h-5" />
        </span>
        <div>
          <h3 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">
            4. Nutq Tempi va Muloqot Odobi (Biofeedback & Vocal Tone)
          </h3>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            Gapirish tezligi (WPM), intonatsiya tebranishi va pedagogik etika standartlari
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        {/* WPM Card */}
        <div className="p-4 rounded-xl bg-zinc-50 dark:bg-zinc-950/60 border border-zinc-200 dark:border-zinc-800">
          <div className="flex items-center justify-between text-zinc-500 text-xs mb-2">
            <span className="flex items-center gap-1.5 font-medium">
              <Gauge className="w-4 h-4 text-indigo-500" />
              Nutq Tempi (WPM)
            </span>
            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${wpmStatus.badge}`}>
              {wpmStatus.label}
            </span>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-zinc-900 dark:text-zinc-100">{avgWpm}</span>
            <span className="text-xs text-zinc-500 font-medium">so‘z / daqiqa</span>
          </div>
          <div className="mt-2 text-[11px] text-zinc-500">
            Oliy taʼlim maʼruzalari uchun tavsiya etilgan standart: 120–155 WPM.
          </div>
        </div>

        {/* Pedagogical Tone */}
        <div className="p-4 rounded-xl bg-zinc-50 dark:bg-zinc-950/60 border border-zinc-200 dark:border-zinc-800">
          <div className="flex items-center justify-between text-zinc-500 text-xs mb-2">
            <span className="flex items-center gap-1.5 font-medium">
              <Volume2 className="w-4 h-4 text-emerald-500" />
              Pedagogik Ohang Bahosi
            </span>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300">
              Rag‘batlantiruvchi
            </span>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-emerald-600 dark:text-emerald-400">{pedagogicalToneScore}</span>
            <span className="text-xs text-zinc-500 font-medium">/ 10 ball</span>
          </div>
          <div className="mt-2 text-[11px] text-zinc-500">
            Asosiy uslub: Qo‘llab-quvvatlovchi va jonli (Engaging & Supportive).
          </div>
        </div>

        {/* Ethics Compliance */}
        <div className="p-4 rounded-xl bg-zinc-50 dark:bg-zinc-950/60 border border-zinc-200 dark:border-zinc-800">
          <div className="flex items-center justify-between text-zinc-500 text-xs mb-2">
            <span className="flex items-center gap-1.5 font-medium">
              <ShieldCheck className="w-4 h-4 text-teal-500" />
              Etika va Muomala Madaniyati
            </span>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-teal-100 dark:bg-teal-950 text-teal-800 dark:text-teal-300">
              Aʼlo daraja
            </span>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-teal-600 dark:text-teal-400">{avgEthics}%</span>
            <span className="text-xs text-zinc-500 font-medium">muvofiqlik</span>
          </div>
          <div className="mt-2 text-[11px] text-zinc-500">
            Dars davomida qo‘pollik, diskriminatsiya yoki agressiv bosim qayd etilmadi.
          </div>
        </div>
      </div>

      {/* Biofeedback Whisper Guard section */}
      <div className="p-3.5 rounded-xl bg-gradient-to-r from-teal-500/10 via-indigo-500/10 to-transparent border border-teal-500/20 text-xs flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-teal-500/20 text-teal-600 dark:text-teal-300 flex items-center justify-center shrink-0">
            <HeartPulse className="w-4 h-4 animate-pulse" />
          </div>
          <div>
            <div className="font-semibold text-zinc-900 dark:text-zinc-100">
              Biofeedback Guard — Pichirlash Signali Faoliyati:
            </div>
            <div className="text-zinc-600 dark:text-zinc-400 text-[11px]">
              Darsning 22-daqiqasida gapirish tempi 168 WPM ga yetganda ko‘zoynak karnayiga qisqa pichirlash signali berildi: &quot;O‘qituvchi, chuqur nafas oling, tempni sekinlashtiring&quot;. Natijada 2 daqiqa ichida temp 138 WPM ga tushirildi.
            </div>
          </div>
        </div>
        <span className="hidden sm:inline-block px-2.5 py-1 text-[10px] font-bold bg-white dark:bg-zinc-800 text-teal-700 dark:text-teal-300 rounded-md border border-teal-200 dark:border-teal-800 shrink-0">
          Muvozanat tiklandi
        </span>
      </div>
    </div>
  );
};
