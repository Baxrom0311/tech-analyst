'use client';

import React from 'react';
import Link from 'next/link';
import {
  Glasses,
  UploadCloud,
  BarChart3,
  Database,
  ArrowRight,
  CheckCircle2,
  Sparkles,
  Layers,
  Cpu,
  Eye,
  TrendingUp,
  Award,
  Users,
  Clock,
  Compass,
  FileCheck,
  ChevronRight,
} from 'lucide-react';
import { mockLessonSession } from '@/lib/mockData';

export default function DashboardPage() {
  const recentLessons = [
    {
      id: 'lesson-session-mta-101',
      course: "Ma'lumotlar Tuzilmalari va Algoritmlar",
      topic: 'B-Daraxtlar va Balanslash (M-Way Search Trees)',
      group: 'DI-21',
      date: 'Bugun, 09:00',
      duration: '80 daq',
      qualityScore: 92.8,
      topicAdherence: '91.4%',
      engagement: '78.6%',
      status: 'Tahlil yakunlangan',
    },
    {
      id: 'lesson-session-mta-100',
      course: "Ma'lumotlar Tuzilmalari va Algoritmlar",
      topic: 'Qizil-Qora Daraxtlar va AVL Balanslash',
      group: 'DI-21',
      date: 'Kecha, 11:30',
      duration: '80 daq',
      qualityScore: 89.5,
      topicAdherence: '88.0%',
      engagement: '74.2%',
      status: 'Tahlil yakunlangan',
    },
    {
      id: 'lesson-session-db-204',
      course: 'Maʼlumotlar Bazalarini Boshqarish',
      topic: 'PostgreSQL da B-Tree va GIN Indekslar',
      group: 'AT-19',
      date: '16-Sentabr',
      duration: '75 daq',
      qualityScore: 94.0,
      topicAdherence: '95.2%',
      engagement: '83.0%',
      status: 'Tahlil yakunlangan',
    },
  ];

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Hero Banner with Smart Glasses Live Status */}
        <div className="relative rounded-3xl bg-gradient-to-br from-indigo-950 via-slate-900 to-zinc-950 p-8 sm:p-10 text-white overflow-hidden shadow-2xl border border-indigo-900/50">
          <div className="absolute -right-10 -bottom-10 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none"></div>
          <div className="absolute right-1/3 -top-10 w-72 h-72 bg-blue-500/10 rounded-full blur-2xl pointer-events-none"></div>

          <div className="relative z-10 max-w-3xl space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-3 py-1 rounded-full text-xs font-bold bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
                OTM Professor-O‘qituvchilari Uchun Multimodal AI Platformasi
              </span>
              <span className="px-3 py-1 rounded-full text-xs font-semibold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                INMO Air 3 & Gemini Live: Online
              </span>
            </div>

            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white">
              RealTeach AI — Aqlli Auditoriya va Dars Pedagogik Intellekti
            </h1>

            <p className="text-sm sm:text-base text-zinc-300 leading-relaxed">
              Smart Glasses orqali dars jarayonini real-time tahlil qiling: Sillabus bo‘yicha mavzuga muvofiqlik (Drift), 6 ta sektor bo‘yicha fazoviy issiqlik xaritasi, talabalar yuz emotsiyalari va OTM sifat indeksi.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link
                href="/lessons/prep"
                className="flex items-center gap-2 px-5 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs sm:text-sm shadow-lg shadow-indigo-600/30 transition-all hover:scale-[1.02]"
              >
                <UploadCloud className="w-4 h-4" />
                <span>Yangi Darsga Tayyorgarlik (PPTX Yuklash)</span>
              </Link>

              <Link
                href="/lessons/lesson-session-mta-101"
                className="flex items-center gap-2 px-5 py-3 rounded-xl bg-white/10 hover:bg-white/20 text-white font-semibold text-xs sm:text-sm backdrop-blur-sm border border-white/15 transition-all"
              >
                <BarChart3 className="w-4 h-4 text-cyan-400" />
                <span>Oxirgi Dars Tahliliy Hisoboti</span>
              </Link>

              <Link
                href="/dataset"
                className="flex items-center gap-2 px-5 py-3 rounded-xl bg-white/10 hover:bg-white/20 text-white font-semibold text-xs sm:text-sm backdrop-blur-sm border border-white/15 transition-all"
              >
                <Database className="w-4 h-4 text-emerald-400" />
                <span>Dataset Fabrikasi (JSONL)</span>
              </Link>
            </div>
          </div>
        </div>

        {/* 4 Quick Stat Summary Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white dark:bg-zinc-900 p-5 rounded-2xl border border-zinc-200 dark:border-zinc-800 shadow-xs">
            <div className="flex items-center justify-between text-zinc-500 text-xs mb-1">
              <span className="font-semibold uppercase tracking-wider text-[10px]">O‘rtacha Sifat Indeksi</span>
              <Award className="w-4 h-4 text-amber-500" />
            </div>
            <div className="text-3xl font-black text-zinc-900 dark:text-zinc-100">92.4 <span className="text-sm font-normal text-emerald-500">A+</span></div>
            <p className="text-[11px] text-zinc-500 mt-1">OTM sifat standartiga 100% muvofiq</p>
          </div>

          <div className="bg-white dark:bg-zinc-900 p-5 rounded-2xl border border-zinc-200 dark:border-zinc-800 shadow-xs">
            <div className="flex items-center justify-between text-zinc-500 text-xs mb-1">
              <span className="font-semibold uppercase tracking-wider text-[10px]">Sillabusga Muvofiqlik</span>
              <Compass className="w-4 h-4 text-blue-500" />
            </div>
            <div className="text-3xl font-black text-blue-600 dark:text-blue-400">91.4%</div>
            <p className="text-[11px] text-zinc-500 mt-1">Chetlashish zonasi: o‘rtacha &lt; 3 daqiqa</p>
          </div>

          <div className="bg-white dark:bg-zinc-900 p-5 rounded-2xl border border-zinc-200 dark:border-zinc-800 shadow-xs">
            <div className="flex items-center justify-between text-zinc-500 text-xs mb-1">
              <span className="font-semibold uppercase tracking-wider text-[10px]">Auditoriya Diqqati</span>
              <Eye className="w-4 h-4 text-emerald-500" />
            </div>
            <div className="text-3xl font-black text-emerald-600 dark:text-emerald-400">78.6%</div>
            <p className="text-[11px] text-zinc-500 mt-1">Vision & Affect kamerasi tahlili</p>
          </div>

          <div className="bg-white dark:bg-zinc-900 p-5 rounded-2xl border border-zinc-200 dark:border-zinc-800 shadow-xs">
            <div className="flex items-center justify-between text-zinc-500 text-xs mb-1">
              <span className="font-semibold uppercase tracking-wider text-[10px]">Nutq Madaniyati & Etika</span>
              <CheckCircle2 className="w-4 h-4 text-teal-500" />
            </div>
            <div className="text-3xl font-black text-teal-600 dark:text-teal-400">97.0%</div>
            <p className="text-[11px] text-zinc-500 mt-1">Temp: 140 WPM (Optimal meʼyor)</p>
          </div>
        </div>

        {/* Recent Lessons List */}
        <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 p-6 shadow-xs">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
            <div>
              <h2 className="text-base font-bold text-zinc-900 dark:text-zinc-100 flex items-center gap-2">
                <BarChart3 className="w-5 h-5 text-indigo-600" />
                Oxirgi O‘tkazilgan Darslar va Tahlillar
              </h2>
              <p className="text-xs text-zinc-500 mt-0.5">
                INMO Air 3 ko‘zoynagi orqali avtomatik qayd etilgan va tahlil qilingan dars mashg‘ulotlari
              </p>
            </div>

            <Link
              href="/lessons/lesson-session-mta-101"
              className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1"
            >
              Barcha hisobotlarni ko‘rish <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="space-y-3">
            {recentLessons.map((item) => (
              <div
                key={item.id}
                className="p-4 rounded-xl bg-zinc-50 dark:bg-zinc-950/50 border border-zinc-200 dark:border-zinc-800 hover:border-indigo-400 dark:hover:border-indigo-600 transition-all flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300">
                      {item.course}
                    </span>
                    <span className="text-[10px] font-semibold text-zinc-500">
                      Guruh: {item.group}
                    </span>
                    <span className="text-[10px] text-zinc-400">
                      • {item.date} ({item.duration})
                    </span>
                  </div>

                  <h3 className="text-sm font-bold text-zinc-900 dark:text-zinc-100">
                    {item.topic}
                  </h3>
                </div>

                <div className="flex items-center justify-between md:justify-end gap-4 shrink-0">
                  <div className="flex items-center gap-3 text-right text-xs">
                    <div>
                      <span className="text-[10px] text-zinc-400 block">Sifat Balli</span>
                      <strong className="text-indigo-600 dark:text-indigo-400 font-bold">{item.qualityScore}</strong>
                    </div>
                    <div>
                      <span className="text-[10px] text-zinc-400 block">Sillabus Drift</span>
                      <strong className="text-emerald-600 font-bold">{item.topicAdherence}</strong>
                    </div>
                    <div>
                      <span className="text-[10px] text-zinc-400 block">Faollik</span>
                      <strong className="text-blue-600 font-bold">{item.engagement}</strong>
                    </div>
                  </div>

                  <Link
                    href={`/lessons/${item.id}`}
                    className="flex items-center gap-1 px-3.5 py-1.5 rounded-lg bg-indigo-50 dark:bg-indigo-950/80 text-indigo-700 dark:text-indigo-300 hover:bg-indigo-100 text-xs font-semibold transition-colors"
                  >
                    <span>Hisobot</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* 9 Pillars Overview Infographic */}
        <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 p-6 shadow-xs">
          <div className="mb-4">
            <h2 className="text-base font-bold text-zinc-900 dark:text-zinc-100 flex items-center gap-2">
              <Layers className="w-5 h-5 text-indigo-600" />
              RealTeach AI — 9 Ta Asosiy Pedagogik O‘zak Ustunlar
            </h2>
            <p className="text-xs text-zinc-500 mt-0.5">
              Har bir dars mashg‘ulotida o‘qituvchiga real-time va post-analytics shaklida taqdim etiluvchi imkoniyatlar
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
            <div className="p-3.5 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 space-y-1">
              <span className="font-bold text-indigo-600 dark:text-indigo-400">1. Gaze Peek Mode HUD</span>
              <p className="text-zinc-600 dark:text-zinc-400 text-[11px]">Nigoh yuqoriga qaralganda uyg‘onuvchi reja, formulalar va tezislar.</p>
            </div>
            <div className="p-3.5 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 space-y-1">
              <span className="font-bold text-violet-600 dark:text-violet-400">2. Student Context Engine</span>
              <p className="text-zinc-600 dark:text-zinc-400 text-[11px]">Talaba yuzini ko‘rganda GPA si, zaif mavzusi va individual mos savol eslatmasi.</p>
            </div>
            <div className="p-3.5 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 space-y-1">
              <span className="font-bold text-purple-600 dark:text-purple-400">3. Fazoviy Issiqlik Xaritasi</span>
              <p className="text-zinc-600 dark:text-zinc-400 text-[11px]">Sinfni 6 ta sektorga bo‘lib, qaysi qatorda diqqat yoki zerikish ko‘proqligini aniqlash.</p>
            </div>
            <div className="p-3.5 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 space-y-1">
              <span className="font-bold text-teal-600 dark:text-teal-400">4. Biofeedback Guard</span>
              <p className="text-zinc-600 dark:text-zinc-400 text-[11px]">Ovoz tarangligi va WPM tempini nazorat qilib, karnayga &quot;Nafas oling&quot; deb pichirlash.</p>
            </div>
            <div className="p-3.5 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 space-y-1">
              <span className="font-bold text-cyan-600 dark:text-cyan-400">5. Jonli Q&A Whisper</span>
              <p className="text-zinc-600 dark:text-zinc-400 text-[11px]">Talabaning kutilmagan savoliga 1.5 soniyada ilmiy faktlar tezisini pichirlash.</p>
            </div>
            <div className="p-3.5 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 space-y-1">
              <span className="font-bold text-orange-600 dark:text-orange-400">6. Brain-Break Engine</span>
              <p className="text-zinc-600 dark:text-zinc-400 text-[11px]">35-daqiqadagi kognitiv charchoqni aniqlab, 2 daqiqalik pauza va interaktiv savol eslatmasi.</p>
            </div>
            <div className="p-3.5 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 space-y-1">
              <span className="font-bold text-blue-600 dark:text-blue-400">7. Syllabus Drift Engine</span>
              <p className="text-zinc-600 dark:text-zinc-400 text-[11px]">Tasdiqlangan mavzuga muvofiqlik indeksi va chetlashilgan daqiqalar xaritasi.</p>
            </div>
            <div className="p-3.5 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 space-y-1">
              <span className="font-bold text-amber-600 dark:text-amber-400">8. OTM Sifat Standarti</span>
              <p className="text-zinc-600 dark:text-zinc-400 text-[11px]">Adherence (30%), Tone (25%), Engagement (30%), Gaze (15%) bo‘yicha 100 ballik baho.</p>
            </div>
            <div className="p-3.5 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 space-y-1">
              <span className="font-bold text-emerald-600 dark:text-emerald-400">9. Milliy Dataset Fabrikasi</span>
              <p className="text-zinc-600 dark:text-zinc-400 text-[11px]">Whisper va Vision modellarini o‘qitish uchun audio va kadrlar arxivini JSONL formatda yig‘ish.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
