'use client';

import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import { 
  Search, SlidersHorizontal, X, LayoutDashboard, Pill, 
  Clock, ThumbsUp, Sparkles, Filter, ChevronDown, Check,
  Zap, LogOut, ArrowRight, ShieldAlert, Activity
} from 'lucide-react';
import { MEDICINE_CORPUS } from '@/lib/data';

export default function SearchPage() {
  const [searchQuery, setSearchQuery] = useState('fever');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedForm, setSelectedForm] = useState('All');
  const [booleanMode, setBooleanMode] = useState('OR'); // 'AND' or 'OR'
  const [sortBy, setSortBy] = useState('relevance');
  const [activeFilters, setActiveFilters] = useState([
    { id: 'fever', label: 'Symptom: Fever' },
    { id: 'allopathy', label: 'Category: Allopathy' },
    { id: 'tablet', label: 'Form: Tablet' },
  ]);

  // Dynamic filter application
  const filteredMedicines = useMemo(() => {
    return MEDICINE_CORPUS.filter((med) => {
      // Query match
      const queryLower = searchQuery.toLowerCase().trim();
      const matchesQuery = !queryLower || 
        med.name.toLowerCase().includes(queryLower) ||
        med.generic_name.toLowerCase().includes(queryLower) ||
        med.symptoms.some(s => s.toLowerCase().includes(queryLower));

      // Category match
      const matchesCategory = selectedCategory === 'All' || med.category === selectedCategory;

      // Form match
      const matchesForm = selectedForm === 'All' || med.dosage_form === selectedForm;

      return matchesQuery && matchesCategory && matchesForm;
    }).sort((a, b) => {
      if (sortBy === 'relevance') return b.tfidf_score - a.tfidf_score;
      if (sortBy === 'upvotes') return b.upvotes - a.upvotes;
      return a.name.localeCompare(b.name);
    });
  }, [searchQuery, selectedCategory, selectedForm, sortBy]);

  const removeFilter = (id) => {
    setActiveFilters(prev => prev.filter(f => f.id !== id));
  };

  const clearAllFilters = () => {
    setActiveFilters([]);
    setSearchQuery('');
    setSelectedCategory('All');
    setSelectedForm('All');
  };

  return (
    <div className="min-h-screen bg-[#F4F6F0] dark:bg-[#07241C] text-[#0C3B2E] dark:text-[#F4F6F0] p-3 sm:p-6 transition-colors">
      <div className="max-w-[1400px] mx-auto bg-white dark:bg-[#0C3B2E] rounded-3xl shadow-xl border border-[#6D9773]/20 overflow-hidden flex flex-col lg:flex-row min-h-[850px]">
        
        {/* ================= LEFT SIDEBAR ================= */}
        <aside className="w-full lg:w-64 bg-[#F4F6F0]/60 dark:bg-[#07241C]/60 p-6 border-b lg:border-b-0 lg:border-r border-[#6D9773]/20 flex flex-col justify-between">
          <div className="space-y-8">
            {/* Logo Brand */}
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 rounded-2xl bg-[#0C3B2E] text-[#FFBA00] flex items-center justify-center shadow-md">
                <Pill className="w-6 h-6" />
              </div>
              <span className="font-extrabold text-xl tracking-tight text-[#0C3B2E] dark:text-white">
                Med<span className="text-[#6D9773]">IR</span>
              </span>
            </div>

            {/* Sidebar Navigation */}
            <nav className="space-y-1.5">
              <Link 
                href="/" 
                className="flex items-center space-x-3 px-4 py-3 rounded-2xl text-sm font-semibold text-[#4A665B] dark:text-[#A3B8AD] hover:bg-[#6D9773]/10 hover:text-[#0C3B2E] transition-all"
              >
                <LayoutDashboard className="w-5 h-5" />
                <span>Dashboard</span>
              </Link>

              <Link 
                href="/search" 
                className="flex items-center space-x-3 px-4 py-3 rounded-2xl text-sm font-bold bg-[#0C3B2E] text-white shadow-md shadow-[#0C3B2E]/20"
              >
                <Pill className="w-5 h-5 text-[#FFBA00]" />
                <span>Medicine Search</span>
              </Link>

              <button className="w-full flex items-center space-x-3 px-4 py-3 rounded-2xl text-sm font-semibold text-[#4A665B] dark:text-[#A3B8AD] hover:bg-[#6D9773]/10 transition-all text-left">
                <Clock className="w-5 h-5" />
                <span>Recent Queries</span>
              </button>

              <button className="w-full flex items-center space-x-3 px-4 py-3 rounded-2xl text-sm font-semibold text-[#4A665B] dark:text-[#A3B8AD] hover:bg-[#6D9773]/10 transition-all text-left">
                <Activity className="w-5 h-5" />
                <span>VSM Analytics</span>
              </button>
            </nav>
          </div>

          {/* Promo Upgrade / Medical Disclaimer Box */}
          <div className="mt-8 p-5 rounded-3xl bg-[#0C3B2E] text-white space-y-3 relative overflow-hidden">
            <div className="w-12 h-12 rounded-2xl bg-[#6D9773]/30 text-[#FFBA00] flex items-center justify-center">
              <Sparkles className="w-6 h-6" />
            </div>
            <h4 className="font-bold text-base leading-snug">Rocchio Feedback Engine Active</h4>
            <p className="text-xs text-[#A3B8AD] leading-relaxed">
              Upvoting relevant results dynamically recalculates document TF-IDF weights.
            </p>
            <button className="w-full py-2.5 px-4 rounded-xl bg-[#6D9773] text-white font-bold text-xs hover:bg-[#587B5D] transition-colors">
              View Model Paper
            </button>
          </div>
        </aside>

        {/* ================= MAIN CONTENT AREA ================= */}
        <main className="flex-1 p-6 sm:p-8 flex flex-col justify-between space-y-6">
          <div className="space-y-6">
            
            {/* Top Bar Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2">
              <div>
                <h1 className="text-2xl sm:text-3xl font-black text-[#0C3B2E] dark:text-white tracking-tight">
                  Medicine Search Engine
                </h1>
                <p className="text-xs sm:text-sm text-[#4A665B] dark:text-[#A3B8AD]">
                  Vector Space Model TF-IDF Ranking & Boolean Symptom Retrieval
                </p>
              </div>

              {/* User Quick Info */}
              <div className="flex items-center space-x-3 bg-[#F4F6F0] dark:bg-[#07241C] p-1.5 px-3 rounded-full border border-[#6D9773]/20 self-start sm:self-auto">
                <div className="w-8 h-8 rounded-full bg-[#0C3B2E] text-[#FFBA00] flex items-center justify-center font-bold text-xs">
                  IR
                </div>
                <span className="text-xs font-bold text-[#0C3B2E] dark:text-white">Local Corpus Mode</span>
              </div>
            </div>

            {/* Input & Filter Controls Bar */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
              {/* Primary Search Input */}
              <div className="md:col-span-6 relative flex items-center">
                <Search className="w-5 h-5 absolute left-4 text-[#6D9773]" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search by symptoms (e.g. fever, headache), name..."
                  className="w-full pl-11 pr-4 py-3.5 rounded-2xl bg-[#F4F6F0] dark:bg-[#07241C] border border-[#6D9773]/30 text-sm font-semibold outline-none focus:ring-2 focus:ring-[#6D9773] transition-all"
                />
                {searchQuery && (
                  <button onClick={() => setSearchQuery('')} className="absolute right-4 text-[#4A665B]">
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>

              {/* Category Selector Dropdown */}
              <div className="md:col-span-3 relative">
                <select
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  className="w-full appearance-none px-4 py-3.5 rounded-2xl bg-[#F4F6F0] dark:bg-[#07241C] border border-[#6D9773]/30 text-sm font-semibold text-[#0C3B2E] dark:text-white outline-none focus:ring-2 focus:ring-[#6D9773] cursor-pointer"
                >
                  <option value="All">All Categories</option>
                  <option value="Allopathy">Allopathy</option>
                  <option value="Ayurveda">Ayurveda</option>
                </select>
                <ChevronDown className="w-4 h-4 absolute right-4 top-4 text-[#6D9773] pointer-events-none" />
              </div>

              {/* Boolean Mode Toggle Button with Badge */}
              <button
                onClick={() => setBooleanMode(prev => prev === 'OR' ? 'AND' : 'OR')}
                className="md:col-span-3 px-4 py-3.5 rounded-2xl bg-[#0C3B2E] text-white font-bold text-sm flex items-center justify-between shadow-md hover:bg-[#07241C] transition-all"
              >
                <div className="flex items-center space-x-2">
                  <Filter className="w-4 h-4 text-[#FFBA00]" />
                  <span>Boolean: <strong className="text-[#FFBA00]">{booleanMode}</strong></span>
                </div>
                <span className="w-5 h-5 rounded-full bg-[#6D9773] text-white text-[10px] flex items-center justify-center font-black">
                  {filteredMedicines.length}
                </span>
              </button>
            </div>

            {/* Active Filter Chips */}
            {activeFilters.length > 0 && (
              <div className="flex flex-wrap items-center gap-2 pt-1">
                {activeFilters.map((filter) => (
                  <span
                    key={filter.id}
                    className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-full text-xs font-bold bg-[#6D9773]/15 text-[#0C3B2E] dark:text-[#F4F6F0] border border-[#6D9773]/30"
                  >
                    <button onClick={() => removeFilter(filter.id)} className="hover:text-[#FFBA00]">
                      <X className="w-3 h-3" />
                    </button>
                    <span>{filter.label}</span>
                  </span>
                ))}
                <button
                  onClick={clearAllFilters}
                  className="text-xs font-bold text-[#6D9773] hover:underline px-2 py-1"
                >
                  Clear All
                </button>
              </div>
            )}

            {/* Results Header Count & Sorting */}
            <div className="flex items-center justify-between pt-2">
              <span className="text-sm font-bold text-[#0C3B2E] dark:text-white">
                We&apos;ve found <span className="text-[#6D9773] font-black">{filteredMedicines.length}</span> matching medicines!
              </span>

              <div className="flex items-center space-x-2 text-xs font-semibold">
                <span className="text-[#4A665B] dark:text-[#A3B8AD]">Sort by:</span>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="bg-transparent font-bold text-[#0C3B2E] dark:text-[#FFBA00] outline-none cursor-pointer"
                >
                  <option value="relevance" className="bg-white dark:bg-[#0C3B2E] text-[#0C3B2E] dark:text-white">Relevance Score</option>
                  <option value="upvotes" className="bg-white dark:bg-[#0C3B2E] text-[#0C3B2E] dark:text-white">User Upvotes</option>
                  <option value="name" className="bg-white dark:bg-[#0C3B2E] text-[#0C3B2E] dark:text-white">Alphabetical</option>
                </select>
              </div>
            </div>

            {/* Result Cards Stack */}
            <div className="space-y-4">
              {filteredMedicines.length === 0 ? (
                <div className="p-12 text-center rounded-3xl bg-[#F4F6F0] dark:bg-[#07241C] border border-[#6D9773]/20 space-y-3">
                  <ShieldAlert className="w-10 h-10 mx-auto text-[#BB8A52]" />
                  <h3 className="font-black text-lg text-[#0C3B2E] dark:text-white">No matching medicines found</h3>
                  <p className="text-xs text-[#4A665B] dark:text-[#A3B8AD]">
                    Try clearing your active filter chips or searching for broader symptoms like &quot;fever&quot; or &quot;pain&quot;.
                  </p>
                </div>
              ) : (
                filteredMedicines.map((med, index) => (
                  <div
                    key={med.id}
                    className={`p-5 sm:p-6 rounded-3xl bg-[#F4F6F0] dark:bg-[#07241C] border transition-all duration-200 hover:shadow-md flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                      index === 0 
                        ? 'border-2 border-[#6D9773] shadow-md bg-white dark:bg-[#0C3B2E]' 
                        : 'border-[#6D9773]/20'
                    }`}
                  >
                    {/* Left Details */}
                    <div className="flex items-start space-x-4">
                      {/* Avatar Icon */}
                      <div className="w-12 h-12 rounded-2xl bg-[#0C3B2E] text-[#FFBA00] flex items-center justify-center font-black text-lg shrink-0">
                        {med.name.charAt(0)}
                      </div>

                      <div className="space-y-1.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="text-lg font-black text-[#0C3B2E] dark:text-white leading-tight">
                            {med.name}
                          </h3>
                          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase bg-[#6D9773]/20 text-[#6D9773] border border-[#6D9773]/30">
                            {med.category}
                          </span>
                          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase bg-[#BB8A52]/20 text-[#BB8A52]">
                            {med.dosage_form}
                          </span>
                        </div>

                        <p className="text-xs font-semibold text-[#4A665B] dark:text-[#A3B8AD]">
                          {med.brand} — <span className="italic">{med.generic_name}</span>
                        </p>

                        {/* Symptoms Match Chips */}
                        <div className="flex flex-wrap items-center gap-1.5 pt-1">
                          <span className="text-[10px] font-bold text-[#0C3B2E] dark:text-white">Symptoms:</span>
                          {med.symptoms.map((symptom, i) => (
                            <span 
                              key={i} 
                              className="px-2 py-0.5 rounded-md text-[10px] font-mono bg-white dark:bg-[#0C3B2E] border border-[#6D9773]/30 text-[#0C3B2E] dark:text-[#F4F6F0]"
                            >
                              {symptom}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* Right Metadata & Feedback Actions */}
                    <div className="flex sm:flex-col items-center sm:items-end justify-between sm:justify-center border-t sm:border-t-0 pt-3 sm:pt-0 border-[#6D9773]/20 gap-2 shrink-0">
                      <div className="text-left sm:text-right">
                        <div className="text-sm font-black text-[#6D9773] flex items-center space-x-1 sm:justify-end">
                          <Zap className="w-3.5 h-3.5 text-[#FFBA00]" />
                          <span>{med.match_percentage}% Match Score</span>
                        </div>
                        <span className="text-[10px] font-semibold text-[#4A665B] dark:text-[#A3B8AD] block">
                          Updated {med.updated_ago}
                        </span>
                      </div>

                      {/* Upvote Button */}
                      <button className="px-3 py-1.5 rounded-xl bg-[#6D9773]/15 text-[#0C3B2E] dark:text-white hover:bg-[#6D9773] hover:text-white transition-all flex items-center space-x-1.5 text-xs font-bold border border-[#6D9773]/30">
                        <ThumbsUp className="w-3.5 h-3.5 text-[#FFBA00]" />
                        <span>{med.upvotes}</span>
                      </button>
                    </div>

                  </div>
                ))
              )}
            </div>

          </div>

          {/* Footer Metadata */}
          <div className="pt-6 border-t border-[#6D9773]/20 flex flex-col sm:flex-row items-center justify-between text-xs text-[#4A665B] dark:text-[#A3B8AD]">
            <span>Showing top ranked results powered by local Vector Space Engine</span>
            <span className="font-mono font-semibold text-[#6D9773]">Cosine Similarity $\ge$ 0.70</span>
          </div>
        </main>

      </div>
    </div>
  );
}