'use client';

import React, { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  BarChart3,
  Calendar,
  Clock,
  Download,
  Share2,
  Printer,
  ChevronLeft,
  Glasses,
  CheckCircle2,
  RefreshCw,
  Sparkles,
  Layers,
  Database,
  Users,
  Brain,
  AlertTriangle,
} from 'lucide-react';
import { LessonSession, StudentContext } from '@/lib/types';
import { getLessonReport, exportDatasetToJsonl, fetchLessonStudents } from '@/lib/api';
import { DriftChart } from '@/components/DriftChart';
import { SpatialHeatmap } from '@/components/SpatialHeatmap';
import { EmotionChart } from '@/components/EmotionChart';
import { SpeechEthicsCard } from '@/components/SpeechEthicsCard';
import { QualityScoreCard } from '@/components/QualityScoreCard';
import { GlassesHUDPreview } from '@/components/GlassesHUDPreview';
import { StudentContextCard } from '@/components/StudentContextCard';
import { TranscriptViewer } from '@/components/TranscriptViewer';

export default function LessonReportPage() {
  const params = useParams();
  const router = useRouter();
  const lessonId = (params?.id as string) || 'lesson-session-mta-101';

  const [session, setSession] = useState<LessonSession | null>(null);
  const [students, setStudents] = useState<StudentContext[]>([]);
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);
  const [exportSuccess, setExportSuccess] = useState<string | null>(null);

  useEffect(() => {
    async function loadData() {
      setLoading(true);
      try {
        const [data, studData] = await Promise.all([
          getLessonReport(lessonId),
          fetchLessonStudents(lessonId),
        ]);
        setSession(data);
        setStudents(studData);
      } catch (err) {
        console.error('Error fetching lesson report:', err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, [lessonId]);

  const handleExportDataset = async () => {
    setExporting(true);
    try {
      const res = await exportDatasetToJsonl(lessonId);
      setExportSuccess(`Muvaffaqiyatli eksport qilindi: ${res.count} ta namuna JSONL formatida saqlandi!`);
      setTimeout(() => setExportSuccess(null), 5000);
    } catch (err) {
      console.error(err);
    } finally {
      setExporting(false);
    }
  };

  const handlePrint = () => {
    if (typeof window !== 'undefined') {
      window.print();
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 flex flex-col items-center justify-center space-y-4">
        <div className="w-12 h-12 rounded-full border-4 border-indigo-600 border-t-transparent animate-spin"></div>
        <p className="text-sm font-semibold text-zinc-600 dark:text-zinc-400">
          Smart Glasses va Gemini dars tahlili yuklanmoqda...
        </p>
      </div>
    );
  }

  if (!session) {
    return (
      <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 flex flex-col items-center justify-center space-y-4 p-6 text-center">
        <div className="p-4 rounded-2xl bg-amber-500/10 text-amber-500 border border-amber-500/20">
          <AlertTriangle className="w-10 h-10" />
        </div>
        <h2 className="text-xl font-bold text-zinc-900 dark:text-zinc-100">
          Dars sessiyasi topilmadi yoki hali yakunlanmadi
        </h2>
        <p className="text-sm text-zinc-500 max-w-md">
          Sessiya identifikatori: &quot;{lessonId}&quot; bo‘yicha dars tahlili topilmadi. INMO Air 3 orqali darsni boshlang yoki tahlil yakunlanishini kuting.
        </p>
        <Link
          href="/"
          className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold"
        >
          Bosh sahifaga qaytish
        </Link>
      </div>
    );
  }

  const currentSession = session;

  const computedQualityScore = React.useMemo(() => {
    if (!currentSession.analysis) return 0;
    const a = currentSession.analysis;
    const score = a.topicAdherenceScore * 0.4 + a.averageEngagement * 0.35 + a.pedagogicalToneScore * 2.5;
    return parseFloat(score.toFixed(1));
  }, [currentSession.analysis]);

  const computedSectors = React.useMemo(() => {
    const emotions = currentSession.emotions;
    const lastEmotion = emotions && emotions.length > 0 ? emotions[emotions.length - 1] : null;
    const f = lastEmotion ? lastEmotion.focusedPercent : 80;
    const b = lastEmotion ? lastEmotion.boredPercent : 12;

    return [
      {
        sectorId: 'FL',
        nameUz: 'Old qator - Chap qanot',
        row: 'Old qator' as const,
        col: 'Chap qanot' as const,
        studentCount: 5,
        engagementScore: Math.round(f),
        focusedScore: Math.round(f),
        boredScore: Math.round(b),
        teacherGazePercent: 20,
        status: f > 75 ? ('optimal' as const) : ('attention_needed' as const),
      },
      {
        sectorId: 'FC',
        nameUz: 'Old qator - Markaz',
        row: 'Old qator' as const,
        col: 'Markaz' as const,
        studentCount: 6,
        engagementScore: Math.min(100, Math.round(f + 5)),
        focusedScore: Math.min(100, Math.round(f + 5)),
        boredScore: Math.max(0, Math.round(b - 5)),
        teacherGazePercent: 35,
        status: 'optimal' as const,
      },
      {
        sectorId: 'FR',
        nameUz: 'Old qator - O‘ng qanot',
        row: 'Old qator' as const,
        col: 'O‘ng qanot' as const,
        studentCount: 5,
        engagementScore: Math.round(f - 2),
        focusedScore: Math.round(f - 2),
        boredScore: Math.round(b + 2),
        teacherGazePercent: 18,
        status: 'optimal' as const,
      },
      {
        sectorId: 'BL',
        nameUz: 'Orqa qator - Chap qanot',
        row: 'Orqa qator' as const,
        col: 'Chap qanot' as const,
        studentCount: 5,
        engagementScore: Math.max(0, Math.round(f - 15)),
        focusedScore: Math.max(0, Math.round(f - 15)),
        boredScore: Math.min(100, Math.round(b + 12)),
        teacherGazePercent: 10,
        status: 'attention_needed' as const,
      },
      {
        sectorId: 'BC',
        nameUz: 'Orqa qator - Markaz',
        row: 'Orqa qator' as const,
        col: 'Markaz' as const,
        studentCount: 6,
        engagementScore: Math.max(0, Math.round(f - 8)),
        focusedScore: Math.max(0, Math.round(f - 8)),
        boredScore: Math.min(100, Math.round(b + 6)),
        teacherGazePercent: 12,
        status: 'optimal' as const,
      },
      {
        sectorId: 'BR',
        nameUz: 'Orqa qator - O‘ng qanot (Sovuq zona)',
        row: 'Orqa qator' as const,
        col: 'O‘ng qanot' as const,
        studentCount: 5,
        engagementScore: Math.max(0, Math.round(f - 35)),
        focusedScore: Math.max(0, Math.round(f - 35)),
        boredScore: Math.min(100, Math.round(b + 30)),
        teacherGazePercent: 5,
        status: 'critical' as const,
      },
    ];
  }, [currentSession.emotions]);

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Navigation Breadcrumb & Actions */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors"
          >
            <ChevronLeft className="w-4 h-4" />
            Boshqaruv paneliga qaytish
          </Link>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleExportDataset}
              disabled={exporting}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-zinc-800 dark:text-zinc-200 text-xs font-semibold transition-all shadow-xs"
            >
              <Database className="w-4 h-4 text-indigo-500" />
              <span>{exporting ? 'Eksport qilinmoqda...' : 'HuggingFace JSONL Eksport'}</span>
            </button>

            <button
              type="button"
              onClick={handlePrint}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-zinc-800 dark:text-zinc-200 text-xs font-semibold transition-all shadow-xs"
            >
              <Printer className="w-4 h-4" />
              <span>Chop etish / PDF</span>
            </button>
          </div>
        </div>

        {/* Success Alert */}
        {exportSuccess && (
          <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-xs text-emerald-800 dark:text-emerald-300 flex items-center gap-2 animate-in fade-in">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{exportSuccess}</span>
          </div>
        )}

        {/* Session Header Card */}
        <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 p-6 sm:p-8 shadow-xs relative overflow-hidden">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 relative z-10">
            <div className="space-y-2 max-w-3xl">
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-2.5 py-1 rounded-md text-[11px] font-bold bg-indigo-50 dark:bg-indigo-950/80 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800">
                  {currentSession.courseName}
                </span>
                <span className="px-2.5 py-1 rounded-md text-[11px] font-semibold bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300">
                  Guruh: {currentSession.groupName}
                </span>
                <span className="px-2.5 py-1 rounded-md text-[11px] font-bold bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 flex items-center gap-1">
                  <CheckCircle2 className="w-3 h-3" />
                  Yakunlangan Tahlil
                </span>
              </div>

              <h1 className="text-2xl sm:text-3xl font-extrabold text-zinc-900 dark:text-zinc-100 tracking-tight">
                {currentSession.topicTitle}
              </h1>

              <div className="flex flex-wrap items-center gap-4 text-xs text-zinc-500 pt-1">
                <span className="flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5" /> 18-Sentabr, 2026
                </span>
                <span className="flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5" /> 09:00 — 10:20 (80 daqiqa)
                </span>
                <span className="flex items-center gap-1">
                  <Glasses className="w-3.5 h-3.5 text-indigo-500" /> Qurilma: INMO Air 3 #99
                </span>
                <span className="flex items-center gap-1">
                  <Users className="w-3.5 h-3.5" /> 38 nafar talaba
                </span>
              </div>
            </div>

            {/* Quick Metrics Badge */}
            <div className="flex items-center gap-3 shrink-0">
              <div className="p-4 rounded-xl bg-zinc-50 dark:bg-zinc-950/60 border border-zinc-200 dark:border-zinc-800 text-center min-w-[100px]">
                <div className="text-[10px] uppercase font-bold text-zinc-400">Sifat Balli</div>
                <div className="text-2xl font-black text-indigo-600 dark:text-indigo-400">{computedQualityScore}</div>
                <div className="text-[10px] font-semibold text-emerald-600">A+ Daraja</div>
              </div>
              <div className="p-4 rounded-xl bg-zinc-50 dark:bg-zinc-950/60 border border-zinc-200 dark:border-zinc-800 text-center min-w-[100px]">
                <div className="text-[10px] uppercase font-bold text-zinc-400">Syllabus Drift</div>
                <div className="text-2xl font-black text-emerald-600">
                  {currentSession.analysis?.topicAdherenceScore || 91.4}%
                </div>
                <div className="text-[10px] font-semibold text-zinc-500">Muvofiq</div>
              </div>
            </div>
          </div>
        </div>

        {/* 9 TA USTUN TAHLILI RO'YXATI */}

        {/* Ustun 9: OTM Rektorati Institutional Quality Score & AI Recommendations */}
        <QualityScoreCard analysis={currentSession.analysis} />

        {/* Ustun 1: Topic Drift Chart */}
        <DriftChart
          driftEvents={currentSession.driftEvents}
          topicAdherenceScore={currentSession.analysis?.topicAdherenceScore || 91.4}
        />

        {/* Ustun 2: Spatial Classroom Heatmap (6 sectors) */}
        <SpatialHeatmap sectors={computedSectors} />

        {/* Ustun 3: Audience Vision & Emotion Analysis */}
        <EmotionChart emotions={currentSession.emotions} />

        {/* Ustun 4: Speech & Vocal Ethics Card */}
        <SpeechEthicsCard
          toneMetrics={currentSession.toneMetrics}
          pedagogicalToneScore={currentSession.analysis?.pedagogicalToneScore || 9.2}
        />

        {/* Ustun 5 & 6: Smart Glasses HUD Simulation & Brain Break Engine */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <GlassesHUDPreview
              currentTopic={currentSession.topicTitle}
              currentStep="3-bosqich: Node Split va Median kalit"
              remainingMinutes={15}
              keywords={['B-Tree', 'Order M', 'Node Splitting', 'O(log N)']}
              activeFormula="⌈M/2⌉ - 1 ≤ Keys ≤ M - 1"
              whisperAlert="Talabalar diqqati 84%. Orqa qatorga savol berishingiz mumkin."
            />
          </div>

          {/* Brain-Break Engine Card */}
          <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 p-6 shadow-xs flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2 mb-3">
                <span className="p-2 rounded-xl bg-orange-50 dark:bg-orange-950/50 text-orange-600 dark:text-orange-400">
                  <Brain className="w-5 h-5" />
                </span>
                <div>
                  <h3 className="text-sm font-bold text-zinc-900 dark:text-zinc-100">
                    Brain-Break Engine
                  </h3>
                  <p className="text-[11px] text-zinc-500">
                    Kognitiv charchoqni oldini olish datchigi
                  </p>
                </div>
              </div>

              <div className="space-y-3 text-xs">
                <div className="p-3 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800">
                  <div className="text-zinc-500 text-[10px] uppercase font-bold mb-1">
                    35-Daqiqa Kognitiv Charchoq
                  </div>
                  <div className="flex items-center justify-between font-semibold text-zinc-900 dark:text-zinc-100">
                    <span>Zerikish ko‘rsatkichi:</span>
                    <span className="text-red-500 font-bold">24% (Cho‘qqi)</span>
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-orange-500/10 border border-orange-500/30 text-orange-900 dark:text-orange-200">
                  <div className="font-bold flex items-center gap-1 mb-1">
                    <Sparkles className="w-3.5 h-3.5 text-orange-600" />
                    <span>HUD Pauza Tavsiyasi Ijrosi:</span>
                  </div>
                  <p className="text-[11px] leading-snug">
                    O‘qituvchiga &quot;Interaktiv viktorina o‘tkazing&quot; signali berildi. 2 daqiqalik savol-javobdan so‘ng auditoriya diqqati 84% ga tiklandi.
                  </p>
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-zinc-200 dark:border-zinc-800 text-[10px] text-zinc-500">
              Optimal ritm: Har 30–35 daqiqada 90 soniyalik aqliy tanaffus.
            </div>
          </div>
        </div>

        {/* Ustun 7: Student Context Engine ("Xotira Superkuchi") */}
        <StudentContextCard students={students} />

        {/* Ustun 8: Dars Transkripti & STT Whisper */}
        <TranscriptViewer transcripts={currentSession.transcripts} />

        {/* Ustun 9 qo'shimcha: Dataset Export CTA */}
        <div className="p-6 rounded-2xl bg-gradient-to-r from-indigo-900 via-indigo-950 to-zinc-900 text-white border border-indigo-800 shadow-xl flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <Database className="w-5 h-5 text-indigo-400" />
              <h3 className="text-base font-bold">Milliy Dataset Fabrikasi (RealTeach Data Moat)</h3>
            </div>
            <p className="text-xs text-indigo-200 max-w-xl">
              Ushbu darsdan 50+ ta STT Whisper audio kesmalari va yuzlab kadrlar O‘zbek ilmiy nutqi va auditoriya emotsiyalari modelini o‘qitish uchun arxivlandi.
            </p>
          </div>

          <Link
            href="/dataset"
            className="px-5 py-2.5 rounded-xl bg-white text-indigo-950 hover:bg-indigo-50 font-bold text-xs transition-colors shrink-0 shadow-md"
          >
            Dataset Fabrikasiga O‘tish →
          </Link>
        </div>
      </div>
    </div>
  );
}
