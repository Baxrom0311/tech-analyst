'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  Database,
  Download,
  FileAudio,
  FileImage,
  Filter,
  CheckCircle2,
  Sparkles,
  Share2,
  Play,
  Volume2,
  Eye,
  Layers,
  Code2,
  Cpu,
  Search,
  ExternalLink,
} from 'lucide-react';
import { DatasetItem, DatasetType } from '@/lib/types';
import { getDatasetItems, exportDatasetToJsonl } from '@/lib/api';

export default function DatasetFactoryPage() {
  const [items, setItems] = useState<DatasetItem[]>([]);
  const [filterType, setFilterType] = useState<'ALL' | DatasetType>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedItem, setSelectedItem] = useState<DatasetItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);
  const [exportNotification, setExportNotification] = useState<string | null>(null);

  // Audio player state
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);

  useEffect(() => {
    async function loadDataset() {
      try {
        const data = await getDatasetItems();
        if (data && data.length > 0) {
          setItems(data);
          setSelectedItem(data[0]);
        }
      } catch (err) {
        console.error('Failed to load dataset:', err);
      } finally {
        setLoading(false);
      }
    }
    loadDataset();
  }, []);

  const filteredItems = items.filter((item) => {
    if (filterType !== 'ALL' && item.datasetType !== filterType) return false;
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      const annotationStr = JSON.stringify(item.annotation).toLowerCase();
      return item.id.toLowerCase().includes(q) || annotationStr.includes(q);
    }
    return true;
  });

  const handleDownloadJSONL = async () => {
    setExporting(true);
    try {
      const res = await exportDatasetToJsonl();
      // Trigger client-side file download
      const blob = new Blob([res.jsonlContent], { type: 'application/jsonl' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `realteach_dataset_${Date.now()}.jsonl`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);

      setExportNotification(
        `JSONL eksport qilindi! Jami ${res.count} ta namuna HuggingFace Dataset formatida saqlandi.`
      );
      setTimeout(() => setExportNotification(null), 5000);
    } catch (err) {
      console.error(err);
    } finally {
      setExporting(false);
    }
  };

  const togglePlayAudio = () => {
    setIsPlayingAudio(!isPlayingAudio);
    if (!isPlayingAudio) {
      setTimeout(() => setIsPlayingAudio(false), 3000);
    }
  };

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-zinc-200 dark:border-zinc-800 pb-6">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold text-indigo-600 dark:text-indigo-400 uppercase tracking-wider mb-1">
              <Database className="w-4 h-4" />
              <span>Milliy AI Himoya Qatlami (National AI Moat)</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold text-zinc-900 dark:text-zinc-100">
              RealTeach Dataset Fabrikasi
            </h1>
            <p className="text-sm text-zinc-600 dark:text-zinc-400 mt-1">
              O‘zbek tilidagi ilmiy-pedagogik dars nutqlari (Whisper fine-tuning) va auditoriya emotsiyalari (Vision & Affect) bazasi
            </p>
          </div>

          <button
            type="button"
            onClick={handleDownloadJSONL}
            disabled={exporting}
            className="flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-semibold text-xs shadow-lg shadow-emerald-600/20 transition-all hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50"
          >
            <Download className="w-4 h-4" />
            <span>{exporting ? 'Eksport tayyorlanmoqda...' : 'HuggingFace JSONL Yuklab Olish'}</span>
          </button>
        </div>

        {/* Export notification alert */}
        {exportNotification && (
          <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-xs text-emerald-800 dark:text-emerald-300 flex items-center gap-2 animate-in fade-in">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{exportNotification}</span>
          </div>
        )}

        {/* Dataset Stats Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white dark:bg-zinc-900 p-5 rounded-2xl border border-zinc-200 dark:border-zinc-800 shadow-xs">
            <div className="flex items-center justify-between text-zinc-500 text-xs mb-1">
              <span className="font-semibold uppercase tracking-wider text-[10px]">RealTeach-UzSTT</span>
              <FileAudio className="w-4 h-4 text-indigo-500" />
            </div>
            <div className="text-2xl font-black text-zinc-900 dark:text-zinc-100">142.5 soat</div>
            <p className="text-[11px] text-zinc-500 mt-1">16kHz Mono o‘zbek ilmiy audio kesmalari</p>
          </div>

          <div className="bg-white dark:bg-zinc-900 p-5 rounded-2xl border border-zinc-200 dark:border-zinc-800 shadow-xs">
            <div className="flex items-center justify-between text-zinc-500 text-xs mb-1">
              <span className="font-semibold uppercase tracking-wider text-[10px]">RealTeach-Affect</span>
              <FileImage className="w-4 h-4 text-pink-500" />
            </div>
            <div className="text-2xl font-black text-zinc-900 dark:text-zinc-100">84,200+</div>
            <p className="text-[11px] text-zinc-500 mt-1">Yorliqlangan WebP kadrlar va emotsiyalar</p>
          </div>

          <div className="bg-white dark:bg-zinc-900 p-5 rounded-2xl border border-zinc-200 dark:border-zinc-800 shadow-xs">
            <div className="flex items-center justify-between text-zinc-500 text-xs mb-1">
              <span className="font-semibold uppercase tracking-wider text-[10px]">Verifikatsiya</span>
              <CheckCircle2 className="w-4 h-4 text-emerald-500" />
            </div>
            <div className="text-2xl font-black text-emerald-600 dark:text-emerald-400">99.2%</div>
            <p className="text-[11px] text-zinc-500 mt-1">Pedagog ekspertlar tomonidan tasdiqlangan</p>
          </div>

          <div className="bg-white dark:bg-zinc-900 p-5 rounded-2xl border border-zinc-200 dark:border-zinc-800 shadow-xs">
            <div className="flex items-center justify-between text-zinc-500 text-xs mb-1">
              <span className="font-semibold uppercase tracking-wider text-[10px]">HuggingFace Moslik</span>
              <Cpu className="w-4 h-4 text-amber-500" />
            </div>
            <div className="text-2xl font-black text-amber-600 dark:text-amber-400">JSONL</div>
            <p className="text-[11px] text-zinc-500 mt-1">Bitta buyruq bilan train/test split</p>
          </div>
        </div>

        {/* Filters and Search Bar */}
        <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 p-4 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="font-semibold text-zinc-400 mr-1 flex items-center gap-1">
              <Filter className="w-3.5 h-3.5" /> Tur:
            </span>
            <button
              type="button"
              onClick={() => setFilterType('ALL')}
              className={`px-3 py-1.5 rounded-lg transition-colors font-semibold ${
                filterType === 'ALL'
                  ? 'bg-zinc-900 text-white dark:bg-white dark:text-zinc-900'
                  : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400'
              }`}
            >
              Barchasi ({items.length})
            </button>
            <button
              type="button"
              onClick={() => setFilterType('STT_WHISPER')}
              className={`px-3 py-1.5 rounded-lg transition-colors font-semibold ${
                filterType === 'STT_WHISPER'
                  ? 'bg-indigo-600 text-white'
                  : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400'
              }`}
            >
              STT Whisper (Audio)
            </button>
            <button
              type="button"
              onClick={() => setFilterType('VISION_EMOTION')}
              className={`px-3 py-1.5 rounded-lg transition-colors font-semibold ${
                filterType === 'VISION_EMOTION'
                  ? 'bg-pink-600 text-white'
                  : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400'
              }`}
            >
              Vision & Emotsiya (Kadr)
            </button>
            <button
              type="button"
              onClick={() => setFilterType('AUDIO_TONE')}
              className={`px-3 py-1.5 rounded-lg transition-colors font-semibold ${
                filterType === 'AUDIO_TONE'
                  ? 'bg-teal-600 text-white'
                  : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400'
              }`}
            >
              Nutq Ohangi (Tone)
            </button>
            <button
              type="button"
              onClick={() => setFilterType('DRIFT_TEXT')}
              className={`px-3 py-1.5 rounded-lg transition-colors font-semibold ${
                filterType === 'DRIFT_TEXT'
                  ? 'bg-amber-600 text-white'
                  : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400'
              }`}
            >
              Syllabus Drift
            </button>
          </div>

          <div className="relative min-w-[240px]">
            <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Qidirish (ID, transkript, metrika)..."
              className="w-full pl-9 pr-4 py-1.5 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>
        </div>

        {/* Dataset Table and Inspector Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Dataset Items List */}
          <div className="lg:col-span-2 bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 p-5 shadow-xs">
            <h3 className="text-sm font-bold text-zinc-900 dark:text-zinc-100 mb-4 flex items-center justify-between">
              <span>To‘plangan Namunalar Ro‘yxati ({filteredItems.length})</span>
              <span className="text-xs font-normal text-zinc-500">
                Sessiya: lesson-session-mta-101
              </span>
            </h3>

            <div className="space-y-2.5 max-h-[520px] overflow-y-auto pr-2">
              {loading ? (
                <div className="py-12 flex flex-col items-center justify-center space-y-2">
                  <div className="w-6 h-6 rounded-full border-2 border-indigo-600 border-t-transparent animate-spin"></div>
                  <span className="text-xs text-zinc-500">Dataset yuklanmoqda...</span>
                </div>
              ) : filteredItems.length === 0 ? (
                <div className="py-12 text-center text-zinc-500 text-xs border border-dashed border-zinc-200 dark:border-zinc-800 rounded-xl p-4">
                  Hozircha saqlangan dataset namunalari mavjud emas. INMO Air 3 ko‘zoynagi orqali dars o‘tkazilganda audio va kadrlar avtomatik yig‘iladi.
                </div>
              ) : (
                filteredItems.map((item) => {
                  const isSelected = selectedItem?.id === item.id;
                  let typeBadge = { label: 'Audio', bg: 'bg-indigo-100 text-indigo-800 dark:bg-indigo-950 dark:text-indigo-300' };
                  if (item.datasetType === 'VISION_EMOTION') {
                    typeBadge = { label: 'Vision Kadr', bg: 'bg-pink-100 text-pink-800 dark:bg-pink-950 dark:text-pink-300' };
                  } else if (item.datasetType === 'AUDIO_TONE') {
                    typeBadge = { label: 'Ohang', bg: 'bg-teal-100 text-teal-800 dark:bg-teal-950 dark:text-teal-300' };
                  } else if (item.datasetType === 'DRIFT_TEXT') {
                    typeBadge = { label: 'Drift Matn', bg: 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300' };
                  }

                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setSelectedItem(item)}
                    className={`w-full p-3.5 rounded-xl border text-left transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                      isSelected
                        ? 'bg-indigo-50/70 dark:bg-indigo-950/40 border-indigo-500 shadow-xs ring-1 ring-indigo-500/30'
                        : 'bg-zinc-50 dark:bg-zinc-950/40 border-zinc-200 dark:border-zinc-800 hover:border-zinc-300'
                    }`}
                  >
                    <div className="space-y-1 max-w-lg">
                      <div className="flex items-center gap-2">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${typeBadge.bg}`}>
                          {typeBadge.label}
                        </span>
                        <span className="font-mono text-xs font-bold text-zinc-900 dark:text-zinc-100">
                          {item.id}
                        </span>
                        {item.isVerified && (
                          <span className="flex items-center gap-0.5 text-[10px] text-emerald-600 dark:text-emerald-400 font-semibold">
                            <CheckCircle2 className="w-3 h-3" /> Verifikatsiya
                          </span>
                        )}
                      </div>

                      <p className="text-xs text-zinc-600 dark:text-zinc-300 line-clamp-2">
                        {item.annotation.transcript ||
                          (item.annotation.emotions ? `Emotsiyalar: Diqqat ${Math.round(item.annotation.emotions.focused * 100)}%, Qiziqish ${Math.round(item.annotation.emotions.positive * 100)}%` : '') ||
                          item.annotation.text ||
                          `WPM: ${item.annotation.wordsPerMinute}, Tone: ${item.annotation.tone}`}
                      </p>
                    </div>

                    <div className="text-right shrink-0">
                      <span className="text-[10px] text-zinc-400 block font-mono">
                        {new Date(item.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                      <span className="text-[10px] font-semibold text-indigo-600 dark:text-indigo-400">
                        Ko‘rish →
                      </span>
                    </div>
                  </button>
                );
              }))}
            </div>
          </div>

          {/* Detailed Inspector Modal / Card */}
          <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 p-5 shadow-xs flex flex-col justify-between">
            {selectedItem ? (
              <div className="space-y-4">
                <div className="flex items-center justify-between border-b border-zinc-200 dark:border-zinc-800 pb-3">
                  <div>
                    <span className="text-[10px] uppercase font-bold text-zinc-400">Namuna Ko‘rikchisi</span>
                    <h4 className="text-sm font-bold font-mono text-zinc-900 dark:text-zinc-100">
                      {selectedItem.id}
                    </h4>
                  </div>
                  <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300">
                    {selectedItem.datasetType}
                  </span>
                </div>

                {/* Media preview area */}
                {selectedItem.datasetType === 'STT_WHISPER' && (
                  <div className="p-4 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-zinc-700 dark:text-zinc-300 flex items-center gap-1.5">
                        <Volume2 className="w-4 h-4 text-indigo-500" />
                        Audio Pleyer (PCM 16kHz)
                      </span>
                      <span className="text-[10px] font-mono text-zinc-400">
                        {selectedItem.annotation.durationSeconds} soniya
                      </span>
                    </div>

                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={togglePlayAudio}
                        className="w-10 h-10 rounded-xl bg-indigo-600 text-white flex items-center justify-center shadow-md hover:bg-indigo-500 transition-colors"
                      >
                        <Play className={`w-4 h-4 fill-white ${isPlayingAudio ? 'animate-pulse' : ''}`} />
                      </button>
                      <div className="flex-1">
                        <div className="w-full h-2 bg-zinc-200 dark:bg-zinc-800 rounded-full overflow-hidden">
                          <div
                            className={`h-full bg-indigo-500 rounded-full transition-all duration-3000 ${
                              isPlayingAudio ? 'w-full' : 'w-0'
                            }`}
                          ></div>
                        </div>
                        <div className="text-[10px] text-zinc-400 mt-1 flex justify-between">
                          <span>00:00</span>
                          <span>00:0{Math.round(selectedItem.annotation.durationSeconds || 5)}</span>
                        </div>
                      </div>
                    </div>

                    <div className="pt-2 border-t border-zinc-200 dark:border-zinc-800 text-xs">
                      <span className="text-zinc-400 block mb-0.5">O‘zbekcha Matn (Transcript):</span>
                      <p className="font-medium text-zinc-900 dark:text-zinc-100 italic">
                        &quot;{selectedItem.annotation.transcript}&quot;
                      </p>
                    </div>
                  </div>
                )}

                {selectedItem.datasetType === 'VISION_EMOTION' && (
                  <div className="p-4 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-zinc-700 dark:text-zinc-300 flex items-center gap-1.5">
                        <Eye className="w-4 h-4 text-pink-500" />
                        Kamera Kadri (Klass xonasi)
                      </span>
                      <span className="text-[10px] font-mono text-zinc-400">
                        {selectedItem.annotation.facesDetected} yuz aniqlandi
                      </span>
                    </div>

                    {/* Simulated Frame Preview */}
                    <div className="h-36 rounded-lg bg-zinc-900 border border-zinc-700 relative overflow-hidden flex items-center justify-center text-zinc-500 text-xs font-mono">
                      <div className="absolute inset-0 bg-[radial-gradient(#334155_1px,transparent_1px)] [background-size:12px_12px] opacity-40"></div>
                      <div className="text-center relative z-10">
                        <div className="text-pink-400 font-bold mb-1">[Smart Glasses WebP Frame]</div>
                        <div className="text-[10px] text-zinc-400">Bounding Boxes: 28 talaba</div>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-xs">
                      <div className="p-2 rounded bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800">
                        <span className="text-zinc-400 text-[10px] block">Diqqat (Focused):</span>
                        <strong className="text-emerald-500">
                          {Math.round((selectedItem.annotation.emotions?.focused || 0.8) * 100)}%
                        </strong>
                      </div>
                      <div className="p-2 rounded bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800">
                        <span className="text-zinc-400 text-[10px] block">Ijobiy (Positive):</span>
                        <strong className="text-blue-500">
                          {Math.round((selectedItem.annotation.emotions?.positive || 0.75) * 100)}%
                        </strong>
                      </div>
                    </div>
                  </div>
                )}

                {/* JSON annotation viewer */}
                <div>
                  <div className="flex items-center justify-between text-xs font-semibold text-zinc-500 mb-1.5">
                    <span className="flex items-center gap-1">
                      <Code2 className="w-3.5 h-3.5 text-indigo-500" /> HuggingFace JSONL Yorlig‘i
                    </span>
                    <span className="text-[10px] font-mono text-emerald-500">Verified Schema</span>
                  </div>
                  <pre className="p-3 rounded-xl bg-zinc-950 text-emerald-300 font-mono text-[10px] overflow-x-auto max-h-48 border border-zinc-800">
                    {JSON.stringify(selectedItem, null, 2)}
                  </pre>
                </div>
              </div>
            ) : (
              <div className="py-20 text-center text-xs text-zinc-500">
                Namuna tanlanmagan
              </div>
            )}

            <div className="mt-4 pt-3 border-t border-zinc-200 dark:border-zinc-800 flex items-center justify-between text-[11px] text-zinc-500">
              <span>HuggingFace Datasets API mos</span>
              <button
                type="button"
                onClick={handleDownloadJSONL}
                className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
              >
                Eksport qilish →
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
