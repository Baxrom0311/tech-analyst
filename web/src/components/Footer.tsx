import React from 'react';
import { Glasses, Heart, ShieldCheck, Cpu } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="border-t border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 py-8 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-sm text-zinc-600 dark:text-zinc-400">
            <div className="w-6 h-6 rounded bg-indigo-600 text-white flex items-center justify-center">
              <Glasses className="w-3.5 h-3.5" />
            </div>
            <span className="font-semibold text-zinc-900 dark:text-zinc-100">RealTeach AI</span>
            <span>— OTM professorlari va talabalari uchun multimodal AI Agent platformasi</span>
          </div>

          <div className="flex items-center gap-6 text-xs text-zinc-500 dark:text-zinc-400">
            <span className="flex items-center gap-1.5">
              <Cpu className="w-3.5 h-3.5 text-indigo-500" />
              INMO Air 3 & Gemini Live API
            </span>
            <span className="flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
              RealTeach-UzSTT & Affect Data Moat
            </span>
            <span>© 2026 Barcha huquqlar himoyalangan</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
