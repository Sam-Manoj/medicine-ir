'use client';

import React from 'react';
import { Cpu, Database, Layers, Sliders, Sparkles, BookOpen, CheckCircle2 } from 'lucide-react';

export default function AboutIRPage() {
  const concepts = [
    {
      step: '01',
      title: 'Inverted Index & Tokenization',
      icon: <Database className="w-5 h-5 text-[#FFBA00]" />,
      description: 'Raw medical texts are preprocessed with regex tokenization, lowercasing, and medical stop-word filtering. Terms are indexed mapping tokens to posting lists of document IDs.'
    },
    {
      step: '02',
      title: 'TF-IDF Vector Weighting',
      icon: <Cpu className="w-5 h-5 text-[#FFBA00]" />,
      description: 'Term Frequency (TF) measures symptom occurrence inside document fields. Inverse Document Frequency (IDF) penalizes generic terms (e.g. "tablet", "take"), boosting rare clinical terms.'
    },
    {
      step: '03',
      title: 'Cosine Similarity Scoring',
      icon: <Layers className="w-5 h-5 text-[#FFBA00]" />,
      description: 'Calculates dot product cosine angles between the expanded query vector V_q and candidate document vectors V_d, normalizing for varying document field lengths.'
    },
    {
      step: '04',
      title: 'Rocchio Relevance Feedback',
      icon: <Sliders className="w-5 h-5 text-[#FFBA00]" />,
      description: 'Explicit user feedback ("Relevant" / "Not Relevant") updates query vectors via Rocchio formula: Q_new = α·Q_old + β·mean(D_rel) - γ·mean(D_irrel).'
    }
  ];

  return (
    <div className="max-w-5xl mx-auto px-4 py-10 space-y-12 text-[#0C3B2E] dark:text-[#F4F6F0]">
      {/* Page Header */}
      <div className="text-center space-y-4 max-w-2xl mx-auto">
        <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-[#6D9773]/20 border border-[#6D9773]/30 text-xs font-bold text-[#6D9773] dark:text-[#FFBA00]">
          <BookOpen className="w-4 h-4" />
          <span>IR Architecture</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-black text-[#0C3B2E] dark:text-white tracking-tight">
          How Medicine IR Works
        </h1>
        <p className="text-sm font-medium text-[#4A665B] dark:text-[#A3B8AD]">
          Mathematical breakdown of the Vector Space Model and Natural Language Processing algorithms driving search relevance.
        </p>
      </div>

      {/* IR Architecture Workflow Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {concepts.map((c, i) => (
          <div 
            key={i}
            className="p-6 rounded-3xl bg-white dark:bg-[#07241C] border border-[#6D9773]/20 shadow-lg space-y-3 relative overflow-hidden"
          >
            <div className="flex items-center justify-between">
              <div className="w-10 h-10 rounded-2xl bg-[#0C3B2E] flex items-center justify-center">
                {c.icon}
              </div>
              <span className="text-2xl font-black text-[#6D9773]/30 font-mono">{c.step}</span>
            </div>
            <h3 className="text-base font-black text-[#0C3B2E] dark:text-white">{c.title}</h3>
            <p className="text-xs text-[#4A665B] dark:text-[#A3B8AD] leading-relaxed">{c.description}</p>
          </div>
        ))}
      </div>

      {/* Formula Showcase Box */}
      <div className="p-6 sm:p-8 rounded-3xl bg-[#0C3B2E] text-white border border-[#6D9773]/30 space-y-4">
        <div className="flex items-center space-x-2 text-[#FFBA00]">
          <Sparkles className="w-5 h-5" />
          <h3 className="text-base font-bold">Cosine Similarity Formula</h3>
        </div>
        <div className="p-4 rounded-2xl bg-[#07241C] border border-[#6D9773]/30 font-mono text-center text-sm sm:text-base text-[#FFBA00]">
          Similarity(Q, D) = ( Q · D ) / ( ||Q|| × ||D|| )
        </div>
        <p className="text-xs text-[#A3B8AD] leading-relaxed">
          Where Q represents the TF-IDF weighted query vector and D represents the document vector derived from verified medicine uses, eliminating length bias.
        </p>
      </div>
    </div>
  );
}