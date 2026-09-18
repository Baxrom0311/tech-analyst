'use client';

import React, { useState } from 'react';
import { Grid, Eye, Users, AlertCircle, Sparkles, MapPin } from 'lucide-react';
import { SpatialSectorData } from '@/lib/types';

interface SpatialHeatmapProps {
  sectors?: SpatialSectorData[];
}

const defaultSectors: SpatialSectorData[] = [
  { sectorId: 'FL', nameUz: 'Old-Chap qanot', row: 'Old qator', col: 'Chap qanot', studentCount: 5, engagementScore: 80, focusedScore: 80, boredScore: 10, teacherGazePercent: 20, status: 'optimal' },
  { sectorId: 'FC', nameUz: 'Old-Markaziy qator', row: 'Old qator', col: 'Markaz', studentCount: 6, engagementScore: 90, focusedScore: 90, boredScore: 5, teacherGazePercent: 35, status: 'optimal' },
  { sectorId: 'FR', nameUz: 'Old-O‘ng qanot', row: 'Old qator', col: 'O‘ng qanot', studentCount: 5, engagementScore: 82, focusedScore: 82, boredScore: 10, teacherGazePercent: 18, status: 'optimal' },
  { sectorId: 'BL', nameUz: 'Orqa-Chap qanot', row: 'Orqa qator', col: 'Chap qanot', studentCount: 5, engagementScore: 65, focusedScore: 65, boredScore: 25, teacherGazePercent: 10, status: 'attention_needed' },
  { sectorId: 'BC', nameUz: 'Orqa-Markaziy qator', row: 'Orqa qator', col: 'Markaz', studentCount: 6, engagementScore: 75, focusedScore: 75, boredScore: 15, teacherGazePercent: 12, status: 'optimal' },
  { sectorId: 'BR', nameUz: 'Orqa-O‘ng qanot', row: 'Orqa qator', col: 'O‘ng qanot', studentCount: 5, engagementScore: 45, focusedScore: 45, boredScore: 45, teacherGazePercent: 5, status: 'critical' },
];

export const SpatialHeatmap: React.FC<SpatialHeatmapProps> = ({
  sectors = [],
}) => {
  const activeSectors = sectors.length > 0 ? sectors : defaultSectors;
  const [selectedSector, setSelectedSector] = useState<SpatialSectorData>(activeSectors[0]);

  React.useEffect(() => {
    if (sectors.length > 0) {
      setSelectedSector(sectors[0]);
    }
  }, [sectors]);

  // Split into rows
  const backRow = activeSectors.filter((s) => s.row === 'Orqa qator');
  const frontRow = activeSectors.filter((s) => s.row === 'Old qator');

  const getHeatmapColor = (score: number) => {
    if (score >= 80) return 'bg-emerald-500/15 border-emerald-500/40 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-500/25';
    if (score >= 65) return 'bg-amber-500/15 border-amber-500/40 text-amber-700 dark:text-amber-300 hover:bg-amber-500/25';
    return 'bg-red-500/15 border-red-500/40 text-red-700 dark:text-red-300 hover:bg-red-500/25';
  };

  const getBadgeColor = (status: SpatialSectorData['status']) => {
    if (status === 'optimal') return 'bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 border-emerald-300';
    if (status === 'attention_needed') return 'bg-amber-100 dark:bg-amber-950 text-amber-700 dark:text-amber-300 border-amber-300';
    return 'bg-red-100 dark:bg-red-950 text-red-700 dark:text-red-300 border-red-300';
  };

  return (
    <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 p-6 shadow-xs">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-6">
        <div className="flex items-center gap-2">
          <span className="p-2 rounded-xl bg-purple-50 dark:bg-purple-950/50 text-purple-600 dark:text-purple-400">
            <Grid className="w-5 h-5" />
          </span>
          <div>
            <h3 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">
              2. Auditoriya Fazoviy Issiqlik Xaritasi (6 ta Sektor)
            </h3>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              Sinf zonalaridagi talabalar faolligi va o‘qituvchi nigohining fazoviy taqsimoti
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 text-xs font-medium text-zinc-500">
          <span className="flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded bg-emerald-500"></span> Faol (80%+)
          </span>
          <span className="flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded bg-amber-500"></span> O‘rta (65-79%)
          </span>
          <span className="flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded bg-red-500"></span> Kam faol (&lt;65%)
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Spatial Grid representation */}
        <div className="lg:col-span-2 space-y-4">
          <div className="bg-zinc-50 dark:bg-zinc-950/60 p-4 rounded-xl border border-zinc-200/80 dark:border-zinc-800">
            {/* Lecturer Podium indicator */}
            <div className="mb-4 pb-3 border-b border-zinc-200 dark:border-zinc-800 flex items-center justify-center gap-2 text-xs font-semibold text-indigo-600 dark:text-indigo-400">
              <MapPin className="w-4 h-4" />
              <span>O‘QITUVCHI MINBARI VA DOSKA (Front Stage)</span>
            </div>

            {/* Front Row (Old qator: Chap, Markaz, O'ng) */}
            <div className="mb-3">
              <div className="text-[11px] font-semibold text-zinc-400 uppercase tracking-wider mb-1.5 pl-1">
                Old qator (Front Rows)
              </div>
              <div className="grid grid-cols-3 gap-3">
                {frontRow.map((sec) => (
                  <button
                    key={sec.sectorId}
                    type="button"
                    onClick={() => setSelectedSector(sec)}
                    className={`p-3.5 rounded-xl border transition-all text-left relative ${getHeatmapColor(
                      sec.engagementScore
                    )} ${selectedSector.sectorId === sec.sectorId ? 'ring-2 ring-indigo-600 shadow-md scale-[1.02]' : ''}`}
                  >
                    <div className="flex items-center justify-between text-xs font-bold mb-1">
                      <span>{sec.col}</span>
                      <span className="text-sm font-extrabold">{sec.engagementScore}%</span>
                    </div>
                    <div className="text-[11px] opacity-80 flex items-center justify-between">
                      <span className="flex items-center gap-1">
                        <Users className="w-3 h-3" /> {sec.studentCount} talaba
                      </span>
                      <span className="flex items-center gap-1" title="Nigoh ulushi">
                        <Eye className="w-3 h-3" /> {sec.teacherGazePercent}%
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Back Row (Orqa qator: Chap, Markaz, O'ng) */}
            <div>
              <div className="text-[11px] font-semibold text-zinc-400 uppercase tracking-wider mb-1.5 pl-1">
                Orqa qator (Back Rows)
              </div>
              <div className="grid grid-cols-3 gap-3">
                {backRow.map((sec) => (
                  <button
                    key={sec.sectorId}
                    type="button"
                    onClick={() => setSelectedSector(sec)}
                    className={`p-3.5 rounded-xl border transition-all text-left relative ${getHeatmapColor(
                      sec.engagementScore
                    )} ${selectedSector.sectorId === sec.sectorId ? 'ring-2 ring-indigo-600 shadow-md scale-[1.02]' : ''}`}
                  >
                    <div className="flex items-center justify-between text-xs font-bold mb-1">
                      <span>{sec.col}</span>
                      <span className="text-sm font-extrabold">{sec.engagementScore}%</span>
                    </div>
                    <div className="text-[11px] opacity-80 flex items-center justify-between">
                      <span className="flex items-center gap-1">
                        <Users className="w-3 h-3" /> {sec.studentCount} talaba
                      </span>
                      <span className="flex items-center gap-1" title="Nigoh ulushi">
                        <Eye className="w-3 h-3" /> {sec.teacherGazePercent}%
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="p-3 rounded-xl bg-indigo-50/50 dark:bg-indigo-950/30 border border-indigo-200/60 dark:border-indigo-800/40 text-xs text-indigo-900 dark:text-indigo-200 flex items-start gap-2.5">
            <Sparkles className="w-4 h-4 text-indigo-600 dark:text-indigo-400 mt-0.5 shrink-0" />
            <p>
              <strong>Fazoviy Tavsiya:</strong> Professor nigohining 54% qismi Old-Markaz va Old-Chapga qaratilgan.
              Orqa-Chap sektorda (Jasur Bekmurodov guruhi) zerikish 38% ga yetgan. Keyingi darsda o‘qituvchining
              sinf bo‘ylab yurishi va savollarni orqa qanotga qaratishi tavsiya etiladi.
            </p>
          </div>
        </div>

        {/* Selected Sector Details Sidebar */}
        <div className="bg-zinc-50 dark:bg-zinc-950/50 rounded-xl border border-zinc-200 dark:border-zinc-800 p-4 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between border-b border-zinc-200 dark:border-zinc-800 pb-3 mb-3">
              <div>
                <span className="text-[10px] uppercase font-bold text-zinc-400">Tanlangan Sektor</span>
                <h4 className="text-sm font-bold text-zinc-900 dark:text-zinc-100">
                  {selectedSector.nameUz}
                </h4>
              </div>
              <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${getBadgeColor(selectedSector.status)}`}>
                {selectedSector.status === 'optimal' ? 'Optimal' : selectedSector.status === 'attention_needed' ? 'Diqqat lozim' : 'Kritik'}
              </span>
            </div>

            <div className="space-y-3 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-zinc-500">Talabalar soni:</span>
                <span className="font-semibold text-zinc-900 dark:text-zinc-100">{selectedSector.studentCount} nafar</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-zinc-500">Umumiy Faollik (Engagement):</span>
                <span className="font-bold text-indigo-600 dark:text-indigo-400">{selectedSector.engagementScore}%</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-zinc-500">Diqqat (Focused):</span>
                <span className="font-semibold text-emerald-600 dark:text-emerald-400">{selectedSector.focusedScore}%</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-zinc-500">Zerikish (Bored):</span>
                <span className="font-semibold text-red-500">{selectedSector.boredScore}%</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-zinc-500">O‘qituvchi Nigohi Ulushi:</span>
                <span className="font-semibold text-zinc-900 dark:text-zinc-100">{selectedSector.teacherGazePercent}%</span>
              </div>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-zinc-200 dark:border-zinc-800">
            <div className="text-[11px] text-zinc-500 dark:text-zinc-400">
              {selectedSector.status === 'critical' ? (
                <div className="flex items-start gap-1.5 text-red-600 dark:text-red-400">
                  <AlertCircle className="w-3.5 h-3.5 mt-0.5 shrink-0" />
                  <span>Ushbu sektor diqqat markazidan chetda qolgan. Darsda talabalarni bevosita doskaga chiqarish tavsiya etiladi.</span>
                </div>
              ) : selectedSector.status === 'attention_needed' ? (
                <span>O‘rtacha ko‘rsatkich. Mavzuni tushuntirish paytida ushbu sektorga tez-tez nigoh tashlab turing.</span>
              ) : (
                <span className="text-emerald-600 dark:text-emerald-400">Faollik aʼlo darajada. Talabalar mavzuni yuqori ishtiyoq bilan o‘rganmoqda.</span>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
