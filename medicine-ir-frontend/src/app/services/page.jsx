'use client';

import React from 'react';
import { 
  Stethoscope, RefreshCw, Filter, ShieldCheck, 
  Sparkles, Sliders, Zap, ArrowRight, Pill 
} from 'lucide-react';
import Link from 'next/link';

export default function ServicesPage() {
  const services = [
    {
      icon: <Stethoscope className="w-6 h-6 text-[#FFBA00]" />,
      title: 'Symptom-to-Medicine Search',
      description: 'Find target medicines directly by describing symptoms (e.g. "fever", "headache", "chest congestion"). Utilizes TF-IDF cosine ranking over verified medical uses.',
      badge: 'Natural Language IR'
    },
    {
      icon: <RefreshCw className="w-6 h-6 text-[#FFBA00]" />,
      title: 'Alternative Brand & Substitute Finder',
      description: 'Lookup any brand name (e.g. "Augmentin", "Allegra") to instantly retrieve original manufacturer details alongside verified substitute brand alternatives.',
      badge: 'Substitute Engine'
    },
    {
      icon: <Filter className="w-6 h-6 text-[#FFBA00]" />,
      title: 'Natural Negation & Boolean Exclusions',
      description: 'Search naturally using phrasing like "fever without cough" or "pain without nausea". The engine converts terms into Boolean NOT operations automatically.',
      badge: 'Boolean Inverted Index'
    },
    {
      icon: <ShieldCheck className="w-6 h-6 text-[#FFBA00]" />,
      title: 'Habit-Forming & Safety Classifier',
      description: 'Filters out habit-forming or controlled substances in real time, separating everyday OTC medications from prescription-only habit-risk drugs.',
      badge: 'Patient Safety'
    },
    {
      icon: <Zap className="w-6 h-6 text-[#FFBA00]" />,
      title: 'Side-Effect Exclusion Filter',
      description: 'Strictly penalizes and filters out medicines that cause unwanted adverse reactions like drowsiness or nausea, ensuring clean symptom matching.',
      badge: 'Conflict Penalty'
    },
    {
      icon: <Sliders className="w-6 h-6 text-[#FFBA00]" />,
      title: 'Rocchio Vector Space Feedback',
      description: 'Refines search precision by allowing users to mark results as Relevant or Irrelevant, updating TF-IDF query vectors dynamically in memory.',
      badge: 'Adaptive Feedback'
    }
  ];

  return (
    <div className="max-w-6xl mx-auto px-4 py-10 space-y-12 text-[#0C3B2E] dark:text-[#F4F6F0]">
      {/* Page Header */}
      <div className="text-center space-y-4 max-w-2xl mx-auto">
        <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-[#6D9773]/20 border border-[#6D9773]/30 text-xs font-bold text-[#6D9773] dark:text-[#FFBA00]">
          <Pill className="w-4 h-4" />
          <span>System Capabilities</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-black text-[#0C3B2E] dark:text-white tracking-tight">
          MedIR Core Retrieval Services
        </h1>
        <p className="text-sm font-medium text-[#4A665B] dark:text-[#A3B8AD]">
          An end-to-end medical Information Retrieval system built with Vector Space Models, inverted indexing, and patient safety filtering.
        </p>
      </div>

      {/* Services Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {services.map((svc, index) => (
          <div 
            key={index}
            className="p-6 rounded-3xl bg-white dark:bg-[#07241C] border border-[#6D9773]/20 shadow-lg hover:border-[#6D9773] transition-all flex flex-col justify-between space-y-4 group"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="w-12 h-12 rounded-2xl bg-[#0C3B2E] flex items-center justify-center shadow-md">
                  {svc.icon}
                </div>
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase bg-[#6D9773]/20 text-[#6D9773] border border-[#6D9773]/30">
                  {svc.badge}
                </span>
              </div>
              <h3 className="text-lg font-black text-[#0C3B2E] dark:text-white group-hover:text-[#6D9773] transition-colors">
                {svc.title}
              </h3>
              <p className="text-xs text-[#4A665B] dark:text-[#A3B8AD] leading-relaxed">
                {svc.description}
              </p>
            </div>

            <Link 
              href="/"
              className="inline-flex items-center space-x-1.5 text-xs font-bold text-[#6D9773] hover:text-[#0C3B2E] dark:hover:text-[#FFBA00] transition-colors pt-2"
            >
              <span>Try on Search Console</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        ))}
      </div>

      {/* CTA Footer Card */}
      <div className="p-8 rounded-3xl bg-[#0C3B2E] text-white border border-[#6D9773]/40 shadow-xl flex flex-col sm:flex-row items-center justify-between gap-6">
        <div className="space-y-2 text-center sm:text-left">
          <h3 className="text-xl font-extrabold text-[#FFBA00]">Ready to test the engine?</h3>
          <p className="text-xs text-[#A3B8AD]">Search over 222,000+ verified medicine profiles using natural symptoms or brand names.</p>
        </div>
        <Link 
          href="/"
          className="px-6 py-3 rounded-2xl bg-[#FFBA00] text-[#0C3B2E] font-black text-sm hover:scale-105 transition-all shadow-md shrink-0 flex items-center space-x-2"
        >
          <Sparkles className="w-4 h-4" />
          <span>Launch Search Console</span>
        </Link>
      </div>
    </div>
  );
}