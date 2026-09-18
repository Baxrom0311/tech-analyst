'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  UploadCloud,
  FileSpreadsheet,
  FileCheck,
  CheckCircle2,
  Sparkles,
  Play,
  Glasses,
  BookOpen,
  Layers,
  Clock,
  Code,
  Sliders,
  ChevronRight,
  AlertCircle,
} from 'lucide-react';
import { PresentationSlide } from '@/lib/types';
import { GlassesHUDPreview } from '@/components/GlassesHUDPreview';
import { parsePresentationFile, startLesson } from '@/lib/api';

export default function LessonPrepPage() {
  const router = useRouter();

  const [dragActive, setDragActive] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadedFile, setUploadedFile] = useState<{ name: string; size: string } | null>(null);
  const [slides, setSlides] = useState<PresentationSlide[]>([]);
  const [activeSlideIndex, setActiveSlideIndex] = useState(0);

  // Lesson configurations
  const [courseName, setCourseName] = useState("Ma'lumotlar Tuzilmalari va Algoritmlar");
  const [groupName, setGroupName] = useState('DI-21 (Dasturiy Injiniring)');
  const [topicTitle, setTopicTitle] = useState('B-Daraxtlar va Balanslash (M-Way Search Trees)');
  const [isStarting, setIsStarting] = useState(false);

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      await processUploadedFile(file);
    }
  };

  const handleFileInput = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      await processUploadedFile(file);
    }
  };

  const processUploadedFile = async (file: File) => {
    setIsUploading(true);
    try {
      const result = await parsePresentationFile(file);
      setUploadedFile({ name: result.fileName, size: result.fileSize });
      setSlides(result.slides);
      setActiveSlideIndex(0);
    } catch (err) {
      console.error(err);
    } finally {
      setIsUploading(false);
    }
  };

  const handleStartSession = async () => {
    setIsStarting(true);
    const newSessionId = `session-${Date.now()}`;
    await startLesson({
      sessionId: newSessionId,
      courseName,
      topicTitle,
    });
    setIsStarting(false);
    // Navigate to report or active session page
    router.push(`/lessons/${newSessionId}`);
  };

  const activeSlide = slides[activeSlideIndex] || slides[0];

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Page Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-zinc-200 dark:border-zinc-800 pb-6">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold text-indigo-600 dark:text-indigo-400 uppercase tracking-wider mb-1">
              <UploadCloud className="w-4 h-4" />
              <span>Darsga Tayyorgarlik va Sillabus RAG</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold text-zinc-900 dark:text-zinc-100">
              Taqdimot Yuklash va Smart Glasses Rejasini Tuzish
            </h1>
            <p className="text-sm text-zinc-600 dark:text-zinc-400 mt-1">
              PPTX yoki PDF taqdimotingizni yuklang — AI slaydlar matnini ajratadi, kalit so‘zlarni generatsiya qiladi va ko‘zoynak HUD konspektini tayyorlaydi.
            </p>
          </div>

          <button
            type="button"
            onClick={handleStartSession}
            disabled={isStarting}
            className="flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-500 hover:to-blue-500 text-white font-semibold text-sm shadow-lg shadow-indigo-600/20 transition-all hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50"
          >
            <Play className="w-4 h-4 fill-white" />
            <span>{isStarting ? 'Sessiya ochilmoqda...' : 'Darsni Boshlash (Start)'}</span>
          </button>
        </div>

        {/* Section 1: Lesson Metadata Configuration */}
        <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 p-6 shadow-xs">
          <h2 className="text-base font-semibold text-zinc-900 dark:text-zinc-100 mb-4 flex items-center gap-2">
            <Sliders className="w-4 h-4 text-indigo-600" />
            Dars Parametrlari va Sillabus Bog‘liqligi
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-medium text-zinc-500 mb-1">Kurs Nomi</label>
              <input
                type="text"
                value={courseName}
                onChange={(e) => setCourseName(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-xs font-semibold text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-zinc-500 mb-1">Guruh / Kurs</label>
              <input
                type="text"
                value={groupName}
                onChange={(e) => setGroupName(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-xs font-semibold text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-zinc-500 mb-1">Rejalashtirilgan Mavzu (Sillabus)</label>
              <input
                type="text"
                value={topicTitle}
                onChange={(e) => setTopicTitle(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-xs font-semibold text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>
        </div>

        {/* Section 2: Drag and Drop Upload Area */}
        <div
          onDragEnter={handleDrag}
          onDragLeave={handleDrag}
          onDragOver={handleDrag}
          onDrop={handleDrop}
          className={`border-2 border-dashed rounded-2xl p-8 text-center transition-all ${
            dragActive
              ? 'border-indigo-500 bg-indigo-50/50 dark:bg-indigo-950/20 scale-[1.01]'
              : 'border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900/50 hover:border-zinc-400'
          }`}
        >
          <div className="max-w-md mx-auto space-y-3">
            <div className="w-14 h-14 rounded-2xl bg-indigo-100 dark:bg-indigo-950/80 text-indigo-600 dark:text-indigo-400 flex items-center justify-center mx-auto shadow-xs">
              <UploadCloud className="w-7 h-7" />
            </div>

            <div>
              <h3 className="text-base font-bold text-zinc-900 dark:text-zinc-100">
                PPTX yoki PDF taqdimot faylini bu yerga tashlang
              </h3>
              <p className="text-xs text-zinc-500 mt-1">
                Fayl hajmi 50MB gacha qo‘llab-quvvatlanadi (Avtomatik OCR va matn ajratish)
              </p>
            </div>

            <label className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-200 text-xs font-semibold cursor-pointer hover:bg-zinc-200 dark:hover:bg-zinc-700 transition-colors">
              <span>Faylni tanlash</span>
              <input
                type="file"
                accept=".pptx,.pdf,.ppt"
                onChange={handleFileInput}
                className="hidden"
              />
            </label>

            {isUploading && (
              <div className="text-xs text-indigo-600 font-semibold animate-pulse">
                AI taqdimot slaydlarini tahlil qilmoqda...
              </div>
            )}

            {uploadedFile && !isUploading && (
              <div className="mt-4 p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 flex items-center justify-between text-xs text-emerald-800 dark:text-emerald-300 text-left">
                <div className="flex items-center gap-2">
                  <FileCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                  <div>
                    <span className="font-bold">{uploadedFile.name}</span>
                    <span className="text-zinc-500 text-[10px] ml-2">({uploadedFile.size})</span>
                  </div>
                </div>
                <span className="px-2 py-0.5 rounded bg-emerald-200 dark:bg-emerald-900 text-[10px] font-bold">
                  {slides.length} ta slayd tahlil qilindi
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Section 3: Smart Glasses HUD Preview (Live Simulation) */}
        <GlassesHUDPreview
          currentTopic={topicTitle}
          currentStep={activeSlide ? `${activeSlideIndex + 1}-slayd: ${activeSlide.title}` : 'Taqdimot kutilmoqda'}
          remainingMinutes={activeSlide?.estimatedMinutes || 45}
          keywords={activeSlide?.keywords || ['Sillabus', 'Mavzu', 'Reja']}
          activeFormula={activeSlide?.formulas?.[0] || 'O(log N)'}
          whisperAlert={activeSlide?.notesForHUD || 'Taqdimot yuklangandan so‘ng bu yerda aqlli ko‘rsatmalar aks etadi.'}
        />

        {/* Section 4: Slide Grid & Generated Keywords Viewer */}
        <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 p-6 shadow-xs">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-6">
            <div className="flex items-center gap-2">
              <span className="p-2 rounded-xl bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400">
                <Layers className="w-5 h-5" />
              </span>
              <div>
                <h3 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">
                  Tahlil Qilingan Slaydlar va Generatsiya Qilingan Kalit So‘zlar
                </h3>
                <p className="text-xs text-zinc-500 dark:text-zinc-400">
                  Slaydni tanlang — ko‘zoynak HUD ga yuklanadigan konspekt va formulalarni ko‘ring
                </p>
              </div>
            </div>

            <span className="text-xs font-bold text-zinc-500">
              Jami: {slides.length} ta slayd ({slides.reduce((a, b) => a + (b.estimatedMinutes || 0), 0)} daqiqa)
            </span>
          </div>

          {/* Slide list horizontal tabs */}
          {slides.length === 0 ? (
            <div className="py-10 text-center text-xs text-zinc-500 border border-dashed border-zinc-200 dark:border-zinc-800 rounded-xl">
              Hozircha taqdimot yuklanmadi. Yuqoridagi maydonga PPTX yoki PDF faylni yuklang.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
              {slides.map((sl, idx) => {
                const isSelected = idx === activeSlideIndex;
                return (
                  <button
                    key={sl.slideNumber}
                    type="button"
                    onClick={() => setActiveSlideIndex(idx)}
                    className={`p-4 rounded-xl border text-left transition-all relative ${
                      isSelected
                        ? 'bg-indigo-50/70 dark:bg-indigo-950/50 border-indigo-500 ring-2 ring-indigo-500/20 shadow-md'
                        : 'bg-zinc-50 dark:bg-zinc-950/50 border-zinc-200 dark:border-zinc-800 hover:border-zinc-300'
                    }`}
                  >
                    <div className="flex items-center justify-between text-xs mb-2">
                      <span className="font-bold text-indigo-600 dark:text-indigo-400">
                        #{sl.slideNumber}-slayd
                      </span>
                      <span className="text-[10px] text-zinc-400 flex items-center gap-1">
                        <Clock className="w-3 h-3" /> {sl.estimatedMinutes} daq
                      </span>
                    </div>
                    <h4 className="text-xs font-bold text-zinc-900 dark:text-zinc-100 line-clamp-2 mb-2">
                      {sl.title}
                    </h4>
                    <div className="flex flex-wrap gap-1">
                      {sl.keywords.slice(0, 2).map((k, ki) => (
                        <span
                          key={ki}
                          className="text-[9px] px-1.5 py-0.5 rounded bg-zinc-200 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400"
                        >
                          {k}
                        </span>
                      ))}
                    </div>
                  </button>
                );
              })}
            </div>
          )}

          {/* Selected slide detailed view */}
          {activeSlide && (
            <div className="bg-zinc-50 dark:bg-zinc-950/60 rounded-xl border border-zinc-200 dark:border-zinc-800 p-5 space-y-4">
              <div className="flex items-center justify-between border-b border-zinc-200 dark:border-zinc-800 pb-3">
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-1 rounded bg-indigo-600 text-white font-bold text-xs">
                    Slayd #{activeSlide.slideNumber}
                  </span>
                  <h4 className="text-sm font-bold text-zinc-900 dark:text-zinc-100">
                    {activeSlide.title}
                  </h4>
                </div>
                <span className="text-xs font-medium text-zinc-500 flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5" /> Rejalashtirilgan: {activeSlide.estimatedMinutes} daqiqa
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs">
                {/* Left: Content and Formulas */}
                <div className="space-y-3">
                  <div>
                    <span className="font-semibold text-zinc-500 uppercase text-[10px] block mb-1">
                      Slayd Mazmuni:
                    </span>
                    <p className="text-zinc-800 dark:text-zinc-200 leading-relaxed bg-white dark:bg-zinc-900 p-3 rounded-lg border border-zinc-200 dark:border-zinc-800">
                      {activeSlide.content}
                    </p>
                  </div>

                  {activeSlide.formulas.length > 0 && (
                    <div>
                      <span className="font-semibold text-zinc-500 uppercase text-[10px] block mb-1">
                        Aniqlangan Matematik Formulalar:
                      </span>
                      <div className="space-y-1.5">
                        {activeSlide.formulas.map((form, fi) => (
                          <div
                            key={fi}
                            className="font-mono bg-zinc-900 text-cyan-300 p-2 rounded-lg text-xs border border-zinc-700"
                          >
                            {form}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* Right: Keywords and Smart Glasses Notes */}
                <div className="space-y-3">
                  <div>
                    <span className="font-semibold text-zinc-500 uppercase text-[10px] block mb-1">
                      Generatsiya qilingan kalit so‘zlar:
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {activeSlide.keywords.map((kw, kwi) => (
                        <span
                          key={kwi}
                          className="px-2.5 py-1 rounded-lg bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-200 dark:border-indigo-800 text-indigo-700 dark:text-indigo-300 font-semibold"
                        >
                          #{kw}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="p-3.5 rounded-xl bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200/80 dark:border-amber-900/40">
                    <div className="flex items-center gap-1.5 font-bold text-amber-900 dark:text-amber-200 mb-1">
                      <Glasses className="w-4 h-4 text-amber-600" />
                      <span>INMO Air 3 Ko‘zoynagiga Pichirlanuvchi Maslahat:</span>
                    </div>
                    <p className="text-zinc-700 dark:text-zinc-300 italic">
                      &quot;{activeSlide.notesForHUD}&quot;
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
