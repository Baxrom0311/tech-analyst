'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Glasses,
  BarChart3,
  UploadCloud,
  Database,
  LayoutDashboard,
  Wifi,
  Sparkles,
  User,
} from 'lucide-react';

export const Navbar: React.FC = () => {
  const pathname = usePathname();

  const navItems = [
    { href: '/', label: 'Boshqaruv Paneli', icon: LayoutDashboard },
    { href: '/lessons/prep', label: 'Darsga Tayyorgarlik', icon: UploadCloud },
    { href: '/lessons/lesson-session-mta-101', label: 'Dars Tahliliy Hisoboti', icon: BarChart3 },
    { href: '/dataset', label: 'Dataset Fabrikasi', icon: Database },
  ];

  const isActive = (href: string) => {
    if (href === '/' && pathname === '/') return true;
    if (href !== '/' && pathname.startsWith(href)) return true;
    return false;
  };

  return (
    <header className="sticky top-0 z-50 backdrop-blur-md bg-white/80 dark:bg-zinc-950/80 border-b border-zinc-200/80 dark:border-zinc-800 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Brand Logo */}
          <div className="flex items-center gap-3">
            <Link href="/" className="flex items-center gap-2.5 group">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-600 via-indigo-600 to-cyan-500 flex items-center justify-center text-white shadow-md shadow-indigo-500/20 group-hover:scale-105 transition-transform">
                <Glasses className="w-5 h-5" />
              </div>
              <div className="flex flex-col">
                <div className="flex items-center gap-1.5">
                  <span className="font-bold text-lg tracking-tight bg-gradient-to-r from-zinc-900 via-zinc-800 to-indigo-950 dark:from-white dark:via-zinc-200 dark:to-indigo-200 bg-clip-text text-transparent">
                    RealTeach AI
                  </span>
                  <span className="px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider bg-indigo-100 dark:bg-indigo-950/80 text-indigo-700 dark:text-indigo-300 rounded border border-indigo-200/60 dark:border-indigo-800">
                    MVP
                  </span>
                </div>
                <span className="text-[11px] text-zinc-500 dark:text-zinc-400 font-medium">
                  Smart Glasses Multimodal Copilot
                </span>
              </div>
            </Link>
          </div>

          {/* Navigation Links */}
          <nav className="hidden md:flex items-center gap-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = isActive(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-sm font-medium transition-all ${
                    active
                      ? 'bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400 font-semibold shadow-xs'
                      : 'text-zinc-600 dark:text-zinc-300 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-zinc-900'
                  }`}
                >
                  <Icon className={`w-4 h-4 ${active ? 'text-indigo-600 dark:text-indigo-400' : 'text-zinc-400'}`} />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>

          {/* Right Status Badges & Profile */}
          <div className="flex items-center gap-3">
            {/* Smart Glasses Status Indicator */}
            <div className="hidden lg:flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200/80 dark:border-emerald-800/60 text-emerald-700 dark:text-emerald-300 text-xs font-medium">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
              </span>
              <Glasses className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
              <span>INMO Air 3: Online</span>
              <span className="text-emerald-500/70 dark:text-emerald-400/50">| 18ms</span>
            </div>

            {/* Professor Profile */}
            <div className="flex items-center gap-2.5 pl-2 border-l border-zinc-200 dark:border-zinc-800">
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white font-semibold text-xs shadow-xs">
                AK
              </div>
              <div className="hidden sm:flex flex-col text-left">
                <span className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                  Prof. Anvar Karimov
                </span>
                <span className="text-[10px] text-zinc-500 dark:text-zinc-400">
                  Dasturiy Injiniring
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};
