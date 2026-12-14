'use client';

import React from 'react';
import { Database, Cpu, ShieldCheck } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="border-t border-[#6D9773]/30 bg-[#0C3B2E] text-[#F4F6F0] mt-auto transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-sm">
          
          {/* Card 1: Engine Architecture */}
          <div className="space-y-2">
            <div className="flex items-center space-x-2 text-white font-semibold">
              <Cpu className="w-4 h-4 text-[#FFBA00]" />
              <span>IR Engine Architecture</span>
            </div>
            <p className="text-[#A3B8AD] text-xs leading-relaxed">
              Powered by Vector Space Model (VSM) cosine similarity ranking, TF-IDF term weighting, inverted indexing, and Boolean filtering logic.
            </p>
          </div>

          {/* Card 2: Corpus & Thesaurus */}
          <div className="space-y-2">
            <div className="flex items-center space-x-2 text-white font-semibold">
              <Database className="w-4 h-4 text-[#FFBA00]" />
              <span>Corpus & Thesaurus</span>
            </div>
            <p className="text-[#A3B8AD] text-xs leading-relaxed">
              Natural language symptom preprocessing with medical thesaurus mapping, stemming/lemmatization, and Rocchio upvote feedback tuning.
            </p>
          </div>

          {/* Card 3: Medical Disclaimer */}
          <div className="space-y-2">
            <div className="flex items-center space-x-2 text-white font-semibold">
              <ShieldCheck className="w-4 h-4 text-[#FFBA00]" />
              <span>Medical Disclaimer</span>
            </div>
            <p className="text-[#A3B8AD] text-xs leading-relaxed">
              Information retrieval system for educational reference. Consult licensed health professionals for official medical recommendations.
            </p>
          </div>

        </div>

        {/* Bottom Credits Bar */}
        <div className="border-t border-[#6D9773]/20 mt-6 pt-6 flex flex-col sm:flex-row items-center justify-between text-xs text-[#A3B8AD]">
          <p>© {new Date().getFullYear()} Medicine Information Retrieval System.</p>
          <p className="mt-2 sm:mt-0 font-medium text-[#6D9773]">Next.js App Router Architecture</p>
        </div>
      </div>
    </footer>
  );
}