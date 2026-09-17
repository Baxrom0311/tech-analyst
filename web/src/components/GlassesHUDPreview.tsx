'use client';

import React, { useState } from 'react';
import { Glasses, Eye, Battery, Wifi, Sparkles, Volume2, Clock, ChevronRight } from 'lucide-react';

interface GlassesHUDPreviewProps {
  currentTopic?: string;
  currentStep?: string;
  remainingMinutes?: number;
  keywords?: string[];
  activeFormula?: string;
  whisperAlert?: string;
}

export const GlassesHUDPreview: React.FC<GlassesHUDPreviewProps> = ({
  currentTopic = 'B-Daraxtlar va Balanslash',
  currentStep = '2-bosqich: Tugunlar tuzilishi va Order M',
  remainingMinutes = 14,
  keywords = ['Order M', 'Node Split', 'Median Key', 'O(log N)'],
  activeFormula = '⌈M/2⌉ - 1 ≤ Keys ≤ M - 1',
  whisperAlert = 'Auditoriya diqqati 82%. Jasur Bekmurodovga savol berishingiz mumkin.',
}) => {
  const [peekModeActive, setPeekModeActive] = useState(true);

  return (
    <div className="bg-zinc-950 text-white rounded-2xl border border-zinc-800 p-6 shadow-2xl relative overflow-hidden">
      {/* Background simulated optical grid */}
      <div className="absolute inset-0 bg-[radial-gradient(#1e1b4b_1px,transparent_1px)] [background-size:16px_16px] opacity-40 pointer-events-none"></div>

      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-4 relative z-10">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-emerald-500/20 text-emerald-400 flex items-center justify-center border border-emerald-500/30">
            <Glasses className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-bold text-white tracking-wide">
                INMO Air 3 — Gologramma / HUD Ko‘zoynak Interfeysi
              </h3>
              <span className="px-2 py-0.5 text-[9px] font-mono bg-emerald-950 text-emerald-400 rounded border border-emerald-800">
                FOV 28° Green/OLED
              </span>
            </div>
            <p className="text-[11px] text-zinc-400">
              O‘qituvchi nigohi yuqoriga qaralganda faollashuvchi &quot;Gaze-Activated Peek Mode&quot; simulyatsiyasi
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setPeekModeActive(!peekModeActive)}
          className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
            peekModeActive
              ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30'
              : 'bg-zinc-800 text-zinc-300 hover:bg-zinc-700'
          }`}
        >
          <Eye className="w-3.5 h-3.5" />
          <span>{peekModeActive ? 'Peek Mode: YONIQ' : 'Peek Mode: O‘CHIQ (Shaffof)'}</span>
        </button>
      </div>

      {/* Simulated HUD Eyepiece Display */}
      <div className="relative rounded-xl border border-emerald-500/30 bg-black/80 backdrop-blur-md p-5 font-mono text-emerald-400 min-h-[200px] flex flex-col justify-between shadow-inner">
        {peekModeActive ? (
          <>
            {/* Top HUD Status Bar */}
            <div className="flex items-center justify-between border-b border-emerald-500/20 pb-2 text-[11px] uppercase tracking-wider text-emerald-300/80">
              <div className="flex items-center gap-3">
                <span className="flex items-center gap-1 font-bold text-emerald-400">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping"></span>
                  LIVE HUD
                </span>
                <span>{currentTopic}</span>
              </div>
              <div className="flex items-center gap-3 text-xs">
                <span className="flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5" />
                  Qoldi: {remainingMinutes}m
                </span>
                <span className="flex items-center gap-1">
                  <Battery className="w-3.5 h-3.5 text-emerald-400" />
                  98%
                </span>
              </div>
            </div>

            {/* Main HUD Body */}
            <div className="py-4 grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <div className="text-[10px] text-emerald-500 uppercase tracking-wider mb-1">
                  [REJA BOSQICHI]
                </div>
                <div className="text-sm font-bold text-emerald-200 mb-2">
                  {currentStep}
                </div>
                <div className="text-[10px] text-emerald-500 uppercase tracking-wider mb-1">
                  [KALIT SO‘ZLAR VA TEZISLAR]
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {keywords.map((kw, i) => (
                    <span
                      key={i}
                      className="px-2 py-0.5 rounded bg-emerald-950/80 border border-emerald-600/40 text-[11px] text-emerald-300"
                    >
                      #{kw}
                    </span>
                  ))}
                </div>
              </div>

              <div className="border-l border-emerald-500/20 pl-4 flex flex-col justify-between">
                <div>
                  <div className="text-[10px] text-emerald-500 uppercase tracking-wider mb-1">
                    [SLAYD FORMULASI]
                  </div>
                  <div className="p-2 rounded bg-emerald-950/60 border border-emerald-500/40 text-xs font-bold text-emerald-200">
                    {activeFormula}
                  </div>
                </div>

                <div className="mt-2 text-[11px] text-emerald-300/80 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-cyan-400 animate-spin" />
                  <span>Nigoh: Doska markazida (68%)</span>
                </div>
              </div>
            </div>

            {/* Bottom HUD Whisper Alert */}
            <div className="pt-2 border-t border-emerald-500/20 flex items-center justify-between text-xs text-emerald-300">
              <div className="flex items-center gap-2">
                <Volume2 className="w-4 h-4 text-cyan-400 animate-pulse" />
                <span className="text-cyan-200">
                  <strong>AI Whisper:</strong> &quot;{whisperAlert}&quot;
                </span>
              </div>
              <span className="text-[10px] text-emerald-500/60 uppercase">1.5s Spontaneous Q&A</span>
            </div>
          </>
        ) : (
          <div className="h-44 flex flex-col items-center justify-center text-center text-zinc-500 text-xs">
            <Eye className="w-8 h-8 mb-2 opacity-40 text-zinc-600" />
            <p>Ko‘zoynak shaffof rejimda. Professor nigohi talabalarga qaratilganda displey avtomatik o‘chadi.</p>
            <p className="text-[10px] text-zinc-600 mt-1">Nigohingizni yuqoriga qaratsangiz HUD qayta uyg‘onadi.</p>
          </div>
        )}
      </div>
    </div>
  );
};
