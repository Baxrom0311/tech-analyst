'use client';

import React, { useState, useEffect } from 'react';
import { UserCheck, Sparkles, MessageSquareQuote, GraduationCap, MapPin } from 'lucide-react';
import { StudentContext } from '@/lib/types';

interface StudentContextCardProps {
  students?: StudentContext[];
}

export const StudentContextCard: React.FC<StudentContextCardProps> = ({
  students = [],
}) => {
  const [activeStudent, setActiveStudent] = useState<StudentContext | null>(students[0] || null);

  useEffect(() => {
    if (students.length > 0 && (!activeStudent || !students.some((s) => s.id === activeStudent.id))) {
      setActiveStudent(students[0]);
    }
  }, [students, activeStudent]);

  if (students.length === 0) {
    return (
      <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 p-6 shadow-xs">
        <div className="flex items-center gap-2 mb-3">
          <span className="p-2 rounded-xl bg-violet-50 dark:bg-violet-950/50 text-violet-600 dark:text-violet-400">
            <UserCheck className="w-5 h-5" />
          </span>
          <div>
            <h3 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">
              6. &quot;Xotira Superkuchi&quot; — Talabalar Konteksti (Student Context Engine)
            </h3>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              O‘qituvchi talabaga qaraganda Smart Glasses da ko‘rinadigan shaxsiy GPA, zaif mavzular va mos savollar
            </p>
          </div>
        </div>
        <p className="text-xs text-zinc-500 py-6 text-center border border-dashed border-zinc-200 dark:border-zinc-800 rounded-xl">
          Ushbu dars guruhi uchun talabalar kognitiv profillari topilmadi.
        </p>
      </div>
    );
  }

  const currentStudent = activeStudent || students[0];

  return (
    <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 p-6 shadow-xs">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-6">
        <div className="flex items-center gap-2">
          <span className="p-2 rounded-xl bg-violet-50 dark:bg-violet-950/50 text-violet-600 dark:text-violet-400">
            <UserCheck className="w-5 h-5" />
          </span>
          <div>
            <h3 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">
              6. &quot;Xotira Superkuchi&quot; — Talabalar Konteksti (Student Context Engine)
            </h3>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              O‘qituvchi talabaga qaraganda Smart Glasses da ko‘rinadigan shaxsiy GPA, zaif mavzular va mos savollar
            </p>
          </div>
        </div>

        <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-violet-100 dark:bg-violet-950 text-violet-700 dark:text-violet-300 border border-violet-200 dark:border-violet-800">
          {students.length} nafar talaba profili
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Student list */}
        <div className="space-y-2">
          {students.map((stud) => {
            const isSelected = stud.id === currentStudent.id;
            return (
              <button
                key={stud.id}
                type="button"
                onClick={() => setActiveStudent(stud)}
                className={`w-full p-3 rounded-xl border text-left transition-all flex items-center justify-between ${
                  isSelected
                    ? 'bg-violet-50 dark:bg-violet-950/50 border-violet-300 dark:border-violet-700 shadow-xs'
                    : 'bg-zinc-50 dark:bg-zinc-950/50 border-zinc-200 dark:border-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-800/50'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-violet-600 to-indigo-600 text-white font-bold text-xs flex items-center justify-center">
                    {stud.name.slice(0, 2).toUpperCase()}
                  </div>
                  <div>
                    <div className="text-xs font-bold text-zinc-900 dark:text-zinc-100">
                      {stud.name}
                    </div>
                    <div className="text-[10px] text-zinc-500 flex items-center gap-1">
                      <GraduationCap className="w-3 h-3 text-violet-500" /> GPA: {stud.gpa}
                    </div>
                  </div>
                </div>

                <div className="text-right">
                  <span className="text-[10px] font-medium px-2 py-0.5 rounded bg-zinc-200 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300">
                    {stud.sector.replace('_', ' ')}
                  </span>
                </div>
              </button>
            );
          })}
        </div>

        {/* Active Student Detail View */}
        <div className="lg:col-span-2 bg-zinc-50 dark:bg-zinc-950/60 rounded-xl border border-zinc-200 dark:border-zinc-800 p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between border-b border-zinc-200 dark:border-zinc-800 pb-3 mb-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-violet-600 text-white flex items-center justify-center text-base font-bold shadow-md">
                  {currentStudent.name.slice(0, 2).toUpperCase()}
                </div>
                <div>
                  <h4 className="text-sm font-bold text-zinc-900 dark:text-zinc-100">
                    {currentStudent.name}
                  </h4>
                  <div className="text-xs text-zinc-500 flex items-center gap-2 mt-0.5">
                    <span className="font-semibold text-violet-600 dark:text-violet-400">
                      Akademik GPA: {currentStudent.gpa}
                    </span>
                    <span>•</span>
                    <span className="flex items-center gap-1">
                      <MapPin className="w-3 h-3 text-zinc-400" /> Sektor: {currentStudent.sector}
                    </span>
                  </div>
                </div>
              </div>

              <span className="text-[11px] font-medium text-zinc-500">
                Oxirgi holat: {currentStudent.lastInteraction}
              </span>
            </div>

            {/* Weak topics / Previous gaps */}
            <div className="mb-4">
              <div className="text-[11px] font-semibold uppercase text-zinc-400 mb-1.5">
                Talabaning oldingi darslardagi zaif mavzulari:
              </div>
              <div className="flex flex-wrap gap-2">
                {currentStudent.weakTopics.map((topic, i) => (
                  <span
                    key={i}
                    className="px-2.5 py-1 rounded-md bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/40 text-red-700 dark:text-red-300 text-xs font-medium"
                  >
                    ⚠️ {topic}
                  </span>
                ))}
              </div>
            </div>

            {/* AI Suggested Individual Question */}
            <div className="p-3.5 rounded-xl bg-violet-100/70 dark:bg-violet-950/40 border border-violet-200 dark:border-violet-800/60">
              <div className="flex items-center gap-1.5 text-xs font-bold text-violet-900 dark:text-violet-200 mb-1">
                <MessageSquareQuote className="w-4 h-4 text-violet-600 dark:text-violet-400" />
                <span>O‘qituvchiga tavsiya etilgan individual savol (Smart Glasses eslatmasi):</span>
              </div>
              <p className="text-xs text-zinc-800 dark:text-zinc-200 italic font-medium leading-relaxed">
                &quot;{currentStudent.suggestedQuestion}&quot;
              </p>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-zinc-200 dark:border-zinc-800 text-[11px] text-zinc-500 dark:text-zinc-400 flex items-center justify-between">
            <span className="flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5 text-violet-500" />
              Talaba yuzini tanish tezligi: 180ms
            </span>
            <span className="text-violet-600 dark:text-violet-400 font-medium">
              Individual Taʼlim Traektoriyasi Faol
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
