'use client';

import React from 'react';
import { Database, FileText, CheckCircle, ShieldAlert, Tag, Hash, Layers } from 'lucide-react';

export default function CorpusPage() {
  const stats = [
    { label: 'Total Index Documents', value: '222,000+', icon: <FileText className="w-5 h-5 text-[#FFBA00]" /> },
    { label: 'Unique Term Vocabulary', value: '45,200+', icon: <Hash className="w-5 h-5 text-[#FFBA00]" /> },
    { label: 'Therapeutic Classes', value: '38 Categories', icon: <Layers className="w-5 h-5 text-[#FFBA00]" /> },
    { label: 'Verified Substitutes', value: '180,000+', icon: <CheckCircle className="w-5 h-5 text-[#FFBA00]" /> },
  ];

  const sampleAttributes = [
    { name: 'clean_name', desc: 'Primary drug brand name (e.g., Augmentin 625 Duo Tablet)' },
    { name: 'uses_str', desc: 'Clinical indications and treated symptoms' },
    { name: 'side_effects_str', desc: 'Reported adverse reactions and side effects' },
    { name: 'substitutes_str', desc: 'Manufacturer verified substitute brand alternatives' },
    { name: 'habit_forming', desc: 'Safety classification (Yes / No habit risk)' },
    { name: 'therapeutic_class', desc: 'Primary therapeutic area (e.g., Anti-Infectives, Respiratory)' },
    { name: 'dosage_info', desc: 'Standard dosage form and concentration (e.g., 500mg)' },
  ];

  return (
    <div className="max-w-5xl mx-auto px-4 py-10 space-y-12 text-[#0C3B2E] dark:text-[#F4F6F0]">
      {/* Page Header */}
      <div className="text-center space-y-4 max-w-2xl mx-auto">
        <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-[#6D9773]/20 border border-[#6D9773]/30 text-xs font-bold text-[#6D9773] dark:text-[#FFBA00]">
          <Database className="w-4 h-4" />
          <span>Dataset Statistics</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-black text-[#0C3B2E] dark:text-white tracking-tight">
          Medicine Dataset Corpus
        </h1>
        <p className="text-sm font-medium text-[#4A665B] dark:text-[#A3B8AD]">
          Overview of the structured medical database indexed in inverted memory for real-time TF-IDF retrieval.
        </p>
      </div>

      {/* Stats Counter Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((s, i) => (
          <div key={i} className="p-5 rounded-3xl bg-white dark:bg-[#07241C] border border-[#6D9773]/20 shadow-md space-y-2">
            <div className="w-10 h-10 rounded-2xl bg-[#0C3B2E] flex items-center justify-center">
              {s.icon}
            </div>
            <div className="text-2xl font-black text-[#0C3B2E] dark:text-white">{s.value}</div>
            <div className="text-xs text-[#4A665B] dark:text-[#A3B8AD] font-semibold">{s.label}</div>
          </div>
        ))}
      </div>

      {/* Dataset Schema Attributes Table */}
      <div className="p-6 rounded-3xl bg-white dark:bg-[#07241C] border border-[#6D9773]/20 shadow-lg space-y-4">
        <h3 className="text-lg font-black text-[#0C3B2E] dark:text-white flex items-center gap-2">
          <Tag className="w-5 h-5 text-[#6D9773]" />
          Indexed Document Schema Fields
        </h3>

        <div className="space-y-3">
          {sampleAttributes.map((attr, idx) => (
            <div key={idx} className="p-3.5 rounded-2xl bg-[#F4F6F0] dark:bg-[#0C3B2E] border border-[#6D9773]/20 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <span className="font-mono text-xs font-bold text-[#6D9773] dark:text-[#FFBA00]">
                {attr.name}
              </span>
              <span className="text-xs text-[#4A665B] dark:text-[#A3B8AD] font-medium">
                {attr.desc}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}