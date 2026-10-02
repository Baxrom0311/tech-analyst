'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  UploadCloud,
  BarChart3,
  Database,
  ArrowRight,
  CheckCircle2,
  Sparkles,
  Layers,
  Eye,
  Award,
  Compass,
  ChevronRight,
  Clock,
  BookOpen,
} from 'lucide-react';
import { LessonSession } from '@/lib/types';
import { fetchAllLessons } from '@/lib/api';

export default function DashboardPage() {
  const [lessons, setLessons] = useState<LessonSession[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadLessons() {
      try {
        const data = await fetchAllLessons();
        setLessons(data);
      } catch (err) {
        console.error('Failed to load lessons:', err);
      } finally {
        setLoading(false);
      }
    }
    loadLessons();
  }, []);

  // Compute live aggregate stats from real PostgreSQL lessons
  const stats = React.useMemo(() => {
    const analyzed = lessons.filter((l) => l.analysis != null);
    if (analyzed.length === 0) {
      return {
        avgQuality: '--',
        avgQualityGrade: '',
        avgAdherence: '--',
        avgEngagement: '--',
        avgEthics: '--',
        analyzedCount: 0,
      };
    }

    const totalQuality = analyzed.reduce((acc, l) => {
      const a = l.analysis!;
      const q = a.topicAdherenceScore * 0.4 + a.averageEngagement * 0.35 + a.pedagogicalToneScore * 2.5;
      return acc + q;
    }, 0);

    const totalAdherence = analyzed.reduce((acc, l) => acc + l.analysis!.topicAdherenceScore, 0);
    const totalEngagement = analyzed.reduce((acc, l) => acc + l.analysis!.averageEngagement, 0);
    const totalEthics = analyzed.reduce((acc, l) => acc + l.analysis!.pedagogicalToneScore * 10, 0);

    const avgQ = parseFloat((totalQuality / analyzed.length).toFixed(1));
    const grade = avgQ >= 90 ? 'A+' : avgQ >= 80 ? 'A' : avgQ >= 70 ? 'B' : 'C';

    return {
      avgQuality: avgQ.toString(),
      avgQualityGrade: grade,
      avgAdherence: `${(totalAdherence / analyzed.length).toFixed(1)}%`,
      avgEngagement: `${(totalEngagement / analyzed.length).toFixed(1)}%`,
      avgEthics: `${(totalEthics / analyzed.length).toFixed(1)}%`,
      analyzedCount: analyzed.length,
    };
  }, [lessons]);

  const latestSessionId = lessons.length > 0 ? lessons[0].id : 'active-session';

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
                INMO Air 3 Smart Glasses: Online
              </span>
            </div>

            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white">
              RealTeach AI — Aqlli Auditoriya va Dars Pedagogik Intellekti
            </h1>

            <p className="text-sm sm:text-base text-zinc-300 leading-relaxed">
              INMO Air 3 Smart Glasses orqali dars jarayonini real-time tahlil qiling: Sillabus bo‘yicha mavzuga muvofiqlik (Drift), 6 ta sektor bo‘yicha fazoviy issiqlik xaritasi, talabalar yuz emotsiyalari va OTM sifat indeksi.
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
                href={`/lessons/${latestSessionId}`}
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
            <div className="text-3xl font-black text-zinc-900 dark:text-zinc-100">
              {stats.avgQuality}{' '}
              {stats.avgQualityGrade && (
                <span className="text-sm font-normal text-emerald-500">{stats.avgQualityGrade}</span>
              )}
            </div>
            <p className="text-[11px] text-zinc-500 mt-1">
              {stats.analyzedCount > 0 ? `${stats.analyzedCount} ta dars tahlili asosida` : 'Hali tahlillar mavjud emas'}
            </p>
          </div>

          <div className="bg-white dark:bg-zinc-900 p-5 rounded-2xl border border-zinc-200 dark:border-zinc-800 shadow-xs">
            <div className="flex items-center justify-between text-zinc-500 text-xs mb-1">
              <span className="font-semibold uppercase tracking-wider text-[10px]">Sillabusga Muvofiqlik</span>
              <Compass className="w-4 h-4 text-blue-500" />
            </div>
            <div className="text-3xl font-black text-blue-600 dark:text-blue-400">{stats.avgAdherence}</div>
            <p className="text-[11px] text-zinc-500 mt-1">pgvector semantik masofa tahlili</p>
          </div>

          <div className="bg-white dark:bg-zinc-900 p-5 rounded-2xl border border-zinc-200 dark:border-zinc-800 shadow-xs">
            <div className="flex items-center justify-between text-zinc-500 text-xs mb-1">
              <span className="font-semibold uppercase tracking-wider text-[10px]">Auditoriya Diqqati</span>
              <Eye className="w-4 h-4 text-emerald-500" />
            </div>
            <div className="text-3xl font-black text-emerald-600 dark:text-emerald-400">{stats.avgEngagement}</div>
            <p className="text-[11px] text-zinc-500 mt-1">Vision & Affect kamerasi tahlili</p>
          </div>

          <div className="bg-white dark:bg-zinc-900 p-5 rounded-2xl border border-zinc-200 dark:border-zinc-800 shadow-xs">
            <div className="flex items-center justify-between text-zinc-500 text-xs mb-1">
              <span className="font-semibold uppercase tracking-wider text-[10px]">Nutq Madaniyati & Etika</span>
              <CheckCircle2 className="w-4 h-4 text-teal-500" />
            </div>
            <div className="text-3xl font-black text-teal-600 dark:text-teal-400">{stats.avgEthics}</div>
            <p className="text-[11px] text-zinc-500 mt-1">Audio DSP va intonatsiya bahosi</p>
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
                INMO Air 3 aqlli ko‘zoynagi orqali qayd etilgan dars mashg‘ulotlari
              </p>
            </div>

            {lessons.length > 0 && (
              <Link
                href={`/lessons/${lessons[0].id}`}
                className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1"
              >
                Oxirgi hisobotga o‘tish <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            )}
          </div>

          {loading ? (
            <div className="py-12 flex flex-col items-center justify-center space-y-3">
              <div className="w-8 h-8 rounded-full border-2 border-indigo-600 border-t-transparent animate-spin"></div>
              <p className="text-xs text-zinc-500">Darslar ro‘yxati yuklanmoqda...</p>
            </div>
          ) : lessons.length === 0 ? (
            <div className="py-12 flex flex-col items-center justify-center text-center space-y-3 border-2 border-dashed border-zinc-200 dark:border-zinc-800 rounded-xl p-6">
              <BookOpen className="w-10 h-10 text-zinc-400" />
              <div>
                <h3 className="text-sm font-bold text-zinc-800 dark:text-zinc-200">
                  Hozircha dars sessiyalari mavjud emas
                </h3>
                <p className="text-xs text-zinc-500 mt-1 max-w-sm">
                  Yangi dars taqdimotini yuklang yoki Smart Glasses ilovasini ishga tushiring.
                </p>
              </div>
              <Link
                href="/lessons/prep"
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-semibold"
              >
                Taqdimot yuklash
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {lessons.map((item) => {
                const analysis = item.analysis;
                const qualityScore = analysis
                  ? parseFloat(
                      (
                        analysis.topicAdherenceScore * 0.4 +
                        analysis.averageEngagement * 0.35 +
                        analysis.pedagogicalToneScore * 2.5
                      ).toFixed(1)
                    )
                  : '--';

                const adherence = analysis ? `${analysis.topicAdherenceScore.toFixed(1)}%` : '--';
                const engagement = analysis ? `${analysis.averageEngagement.toFixed(1)}%` : '--';
                const dateStr = new Date(item.actualStart).toLocaleDateString('uz-UZ', {
                  month: 'short',
                  day: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit',
                });

                return (
                  <div
                    key={item.id}
                    className="p-4 rounded-xl bg-zinc-50 dark:bg-zinc-950/50 border border-zinc-200 dark:border-zinc-800 hover:border-indigo-400 dark:hover:border-indigo-600 transition-all flex flex-col md:flex-row md:items-center justify-between gap-4"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300">
                          {item.courseName}
                        </span>
                        <span className="text-[10px] font-semibold text-zinc-500">Guruh: {item.groupName}</span>
                        <span className="text-[10px] text-zinc-400">• {dateStr}</span>
                      </div>

                      <h3 className="text-sm font-bold text-zinc-900 dark:text-zinc-100">{item.topicTitle}</h3>
                    </div>

                    <div className="flex items-center justify-between md:justify-end gap-4 shrink-0">
                      <div className="flex items-center gap-3 text-right text-xs">
                        <div>
                          <span className="text-[10px] text-zinc-400 block">Sifat Balli</span>
                          <strong className="text-indigo-600 dark:text-indigo-400 font-bold">{qualityScore}</strong>
                        </div>
                        <div>
                          <span className="text-[10px] text-zinc-400 block">Sillabus Drift</span>
                          <strong className="text-emerald-600 font-bold">{adherence}</strong>
                        </div>
                        <div>
                          <span className="text-[10px] text-zinc-400 block">Faollik</span>
                          <strong className="text-blue-600 font-bold">{engagement}</strong>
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
                );
              })}
            </div>
          )}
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
              <p className="text-zinc-600 dark:text-zinc-400 text-[11px]">
                Nigoh yuqoriga qaralganda uyg‘onuvchi reja, formulalar va tezislar.
              </p>
            </div>
            <div className="p-3.5 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 space-y-1">
              <span className="font-bold text-violet-600 dark:text-violet-400">2. Student Context Engine</span>
              <p className="text-zinc-600 dark:text-zinc-400 text-[11px]">
                Talaba yuzini ko‘rganda GPA si, zaif mavzusi va individual mos savol eslatmasi.
              </p>
            </div>
            <div className="p-3.5 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 space-y-1">
              <span className="font-bold text-purple-600 dark:text-purple-400">3. Fazoviy Issiqlik Xaritasi</span>
              <p className="text-zinc-600 dark:text-zinc-400 text-[11px]">
                Sinfni 6 ta sektorga bo‘lib, qaysi qatorda diqqat yoki zerikish ko‘proqligini aniqlash.
              </p>
            </div>
            <div className="p-3.5 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 space-y-1">
              <span className="font-bold text-teal-600 dark:text-teal-400">4. Biofeedback Stress Guard</span>
              <p className="text-zinc-600 dark:text-zinc-400 text-[11px]">
                Ovoz tarangligi va WPM tempini nazorat qilib, ko‘zoynak karnayiga &quot;Nafas oling&quot; deb pichirlash va HUD vizual ko‘k nurli ramka.
              </p>
            </div>
            <div className="p-3.5 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 space-y-1">
              <span className="font-bold text-cyan-600 dark:text-cyan-400">5. Jonli Q&A Whisper</span>
              <p className="text-zinc-600 dark:text-zinc-400 text-[11px]">
                Talabaning kutilmagan savoliga 1.5 soniyada ilmiy faktlar tezisini pichirlash.
              </p>
            </div>
            <div className="p-3.5 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 space-y-1">
              <span className="font-bold text-orange-600 dark:text-orange-400">6. Brain-Break Engine</span>
              <p className="text-zinc-600 dark:text-zinc-400 text-[11px]">
                35-daqiqadagi kognitiv charchoqni aniqlab, 2 daqiqalik pauza va interaktiv savol eslatmasi.
              </p>
            </div>
            <div className="p-3.5 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 space-y-1">
              <span className="font-bold text-blue-600 dark:text-blue-400">7. Syllabus Drift Engine</span>
              <p className="text-zinc-600 dark:text-zinc-400 text-[11px]">
                Tasdiqlangan mavzuga muvofiqlik indeksi va chetlashilgan daqiqalar xaritasi.
              </p>
            </div>
            <div className="p-3.5 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 space-y-1">
              <span className="font-bold text-amber-600 dark:text-amber-400">8. OTM Sifat Standarti</span>
              <p className="text-zinc-600 dark:text-zinc-400 text-[11px]">
                Adherence (30%), Tone (25%), Engagement (30%), Gaze (15%) bo‘yicha 100 ballik baho.
              </p>
            </div>
            <div className="p-3.5 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 space-y-1">
              <span className="font-bold text-emerald-600 dark:text-emerald-400">9. Milliy Dataset Fabrikasi</span>
              <p className="text-zinc-600 dark:text-zinc-400 text-[11px]">
                Whisper va Vision modellarini o‘qitish uchun audio va kadrlar arxivini JSONL formatda yig‘ish.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
