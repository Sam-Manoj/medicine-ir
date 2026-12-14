'use client';

import React, { useState, useEffect } from 'react';
import SplineHero from '@/components/ui/SplineHero';
import { 
  Search, X, Pill, Sparkles, ChevronDown, Zap, 
  ShieldAlert, Filter, ShieldCheck, AlertCircle, 
  Check, Sliders, ChevronLeft, ChevronRight, ArrowRight, RefreshCw, Stethoscope
} from 'lucide-react';
import { fetchMedicineSearch } from '@/lib/api';

export default function HomePage() {
  const [searchQuery, setSearchQuery] = useState('Augmentin');
  
  // Search Mode Target State ('All' | 'Symptom' | 'Medicine')
  const [searchType, setSearchType] = useState('All');

  // Layman Filter States
  const [healthCategory, setHealthCategory] = useState('All');
  const [medicineType, setMedicineType] = useState('All');
  const [habitSafety, setHabitSafety] = useState('All');
  const [avoidSideEffect, setAvoidSideEffect] = useState('All');

  // Pagination State
  const [currentPage, setCurrentPage] = useState(1);
  const [totalResults, setTotalResults] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const pageSize = 20;

  // Search Results Metadata
  const [results, setResults] = useState([]);
  const [expandedQuery, setExpandedQuery] = useState('');
  const [isDirectNameMatch, setIsDirectNameMatch] = useState(false);
  const [isLiveBackend, setIsLiveBackend] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  // Relevance Feedback State
  const [relevanceFeedback, setRelevanceFeedback] = useState({});

  // Main search function triggered on Enter key or Filter change
  const executeSearch = async (overridePage) => {
    setIsLoading(true);
    const targetPage = overridePage || currentPage;
    
    const data = await fetchMedicineSearch({
      query: searchQuery,
      searchType,
      healthCategory,
      medicineType,
      habitSafety,
      avoidSideEffect,
      page: targetPage,
      pageSize: pageSize,
    });

    setResults(data.results);
    setTotalResults(data.total);
    setTotalPages(data.totalPages);
    setExpandedQuery(data.expandedQuery);
    setIsDirectNameMatch(data.isDirectNameMatch);
    setIsLiveBackend(data.isLiveBackend);
    setIsLoading(false); // Stop loading animation when documents arrive
  };

  // Initial load
  useEffect(() => {
    executeSearch(1);
  }, [searchType, healthCategory, medicineType, habitSafety, avoidSideEffect]);

  // Handle Enter Key press in search bar
  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      setCurrentPage(1);
      executeSearch(1);
    }
  };

  const handlePageChange = (newPage) => {
    if (newPage >= 1 && newPage <= totalPages) {
      setCurrentPage(newPage);
      executeSearch(newPage);
      const portalEl = document.getElementById('search-portal');
      if (portalEl) {
        portalEl.scrollIntoView({ behavior: 'smooth' });
      }
    }
  };

  const handleFeedback = (id, type) => {
    setRelevanceFeedback(prev => ({
      ...prev,
      [id]: prev[id] === type ? null : type
    }));

    if (isLiveBackend) {
      fetch('http://localhost:8000/api/feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ doc_id: id, feedback_type: type }),
      }).catch(() => {});
    }
  };

  const resetAllFilters = () => {
    setSearchType('All');
    setHealthCategory('All');
    setMedicineType('All');
    setHabitSafety('All');
    setAvoidSideEffect('All');
    setSearchQuery('Augmentin');
    setCurrentPage(1);
  };

  const relevantCount = Object.values(relevanceFeedback).filter(v => v === 'relevant').length;
  const irrelevantCount = Object.values(relevanceFeedback).filter(v => v === 'irrelevant').length;

  const renderPageNumbers = () => {
    const maxVisible = 10;
    let startPage = Math.max(1, currentPage - 4);
    let endPage = Math.min(totalPages, startPage + maxVisible - 1);

    if (endPage - startPage + 1 < maxVisible) {
      startPage = Math.max(1, endPage - maxVisible + 1);
    }

    const pages = [];
    for (let i = startPage; i <= endPage; i++) {
      pages.push(i);
    }
    return pages;
  };

  return (
    <div className="space-y-10 py-4 text-[#0C3B2E] dark:text-[#F4F6F0]">
      {/* 3D Canvas */}
      <section className="w-full">
        <SplineHero />
      </section>

      {/* Main Search Interface */}
      <section id="search-portal" className="bg-white dark:bg-[#0C3B2E] rounded-3xl shadow-xl border border-[#6D9773]/20 overflow-hidden flex flex-col lg:flex-row min-h-[750px]">
        {/* Console Sidebar */}
        <aside className="w-full lg:w-64 bg-[#F4F6F0]/60 dark:bg-[#07241C]/60 p-6 border-b lg:border-b-0 lg:border-r border-[#6D9773]/20 flex flex-col justify-between">
          <div className="space-y-6">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 rounded-2xl bg-[#0C3B2E] text-[#FFBA00] flex items-center justify-center shadow-md">
                <Pill className="w-6 h-6" />
              </div>
              <span className="font-extrabold text-xl tracking-tight text-[#0C3B2E] dark:text-white">
                Med<span className="text-[#6D9773]">IR</span> Console
              </span>
            </div>

            <div className="space-y-2 text-xs font-semibold">
              <div className="p-3 rounded-2xl bg-white dark:bg-[#0C3B2E] border border-[#6D9773]/20">
                <span className="text-[#0C3B2E] dark:text-white font-bold block">Engine Status</span>
                <span className={`text-[11px] font-bold ${isLiveBackend ? 'text-[#6D9773]' : 'text-[#BB8A52]'}`}>
                  {isLiveBackend ? 'FastAPI Engine Connected' : 'Local Fallback Engine'}
                </span>
              </div>

              {/* Mode Indicator */}
              <div className="p-3 rounded-2xl bg-white dark:bg-[#0C3B2E] border border-[#6D9773]/20 space-y-1">
                <span className="text-[#0C3B2E] dark:text-white font-bold block">Active Search Mode</span>
                <span className="text-[11px] font-bold text-[#FFBA00] uppercase block">
                  {searchType === 'Medicine' ? '💊 Medicine Name Search' : searchType === 'Symptom' ? '🩺 Symptom IR Mode' : '🌐 Auto-Detect Both'}
                </span>
              </div>

              {/* Rocchio Tracker */}
              <div className="p-3 rounded-2xl bg-white dark:bg-[#0C3B2E] border border-[#6D9773]/20 space-y-1.5">
                <span className="text-[#0C3B2E] dark:text-white font-bold flex items-center gap-1.5">
                  <Sliders className="w-3.5 h-3.5 text-[#FFBA00]" />
                  Rocchio Feedback
                </span>
                <div className="flex items-center justify-between text-[11px] font-mono">
                  <span className="text-[#6D9773] font-bold">Dr: {relevantCount}</span>
                  <span className="text-amber-600 font-bold">Dnr: {irrelevantCount}</span>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-6 p-4 rounded-2xl bg-[#0C3B2E] text-white space-y-2 border border-[#6D9773]/30">
            <div className="flex items-center space-x-2 text-[#FFBA00]">
              <Sparkles className="w-4 h-4" />
              <span className="font-bold text-xs">Press Enter to Search</span>
            </div>
            <p className="text-[11px] text-[#A3B8AD]">
              Type your query and press Enter. The green dash animation will run until all documents are retrieved.
            </p>
          </div>
        </aside>

        {/* Main Search Panel */}
        <main className="flex-1 p-6 sm:p-8 flex flex-col justify-between space-y-6">
          <div className="space-y-6">
            
            {/* Mode Switcher */}
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <span className="text-xs font-bold text-[#0C3B2E] dark:text-white flex items-center gap-1.5">
                <Filter className="w-3.5 h-3.5 text-[#6D9773]" />
                Search Mode
              </span>

              <div className="inline-flex p-1 rounded-2xl bg-[#F4F6F0] dark:bg-[#07241C] border border-[#6D9773]/30 text-xs font-bold">
                <button
                  onClick={() => setSearchType('All')}
                  className={`px-3 py-1.5 rounded-xl transition-all ${
                    searchType === 'All'
                      ? 'bg-[#0C3B2E] text-[#FFBA00] shadow-sm'
                      : 'text-[#4A665B] dark:text-[#A3B8AD] hover:text-[#0C3B2E] dark:hover:text-white'
                  }`}
                >
                  🌐 Both / Auto
                </button>

                <button
                  onClick={() => {
                    setSearchType('Symptom');
                    if (searchQuery === 'Augmentin') setSearchQuery('fever without cough');
                  }}
                  className={`px-3 py-1.5 rounded-xl transition-all flex items-center gap-1 ${
                    searchType === 'Symptom'
                      ? 'bg-[#0C3B2E] text-[#FFBA00] shadow-sm'
                      : 'text-[#4A665B] dark:text-[#A3B8AD] hover:text-[#0C3B2E] dark:hover:text-white'
                  }`}
                >
                  <Stethoscope className="w-3.5 h-3.5 text-[#6D9773]" />
                  <span>Symptom Search</span>
                </button>

                <button
                  onClick={() => {
                    setSearchType('Medicine');
                    if (searchQuery.includes('fever')) setSearchQuery('Augmentin');
                  }}
                  className={`px-3 py-1.5 rounded-xl transition-all flex items-center gap-1 ${
                    searchType === 'Medicine'
                      ? 'bg-[#0C3B2E] text-[#FFBA00] shadow-sm'
                      : 'text-[#4A665B] dark:text-[#A3B8AD] hover:text-[#0C3B2E] dark:hover:text-white'
                  }`}
                >
                  <Pill className="w-3.5 h-3.5 text-[#FFBA00]" />
                  <span>Medicine Name</span>
                </button>
              </div>
            </div>

            {/* Search Input Bar with Green Dash Loading Animation */}
            <div className="relative flex items-center">
              <Search className="w-5 h-5 absolute left-4 text-[#6D9773]" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder={
                  searchType === 'Medicine'
                    ? "Enter medicine name & press Enter e.g. 'Augmentin'..."
                    : searchType === 'Symptom'
                    ? "Enter symptoms & press Enter e.g. 'fever without cough'..."
                    : "Search medicine names or symptoms & press Enter..."
                }
                className="w-full pl-11 pr-32 py-3.5 rounded-2xl bg-[#F4F6F0] dark:bg-[#07241C] border border-[#6D9773]/30 text-sm font-semibold outline-none focus:ring-2 focus:ring-[#6D9773] transition-all"
              />

              {/* RIGHT SIDE OF SEARCH BAR: Loading Animation OR Clear Button */}
              <div className="absolute right-4 flex items-center space-x-2">
                {isLoading ? (
                  /* GREEN 4-DASH LOADING ANIMATION */
                  <div className="dash-loader-container" title="Retrieving documents...">
                    <div className="dash uno"></div>
                    <div className="dash dos"></div>
                    <div className="dash tres"></div>
                    <div className="dash cuatro"></div>
                  </div>
                ) : searchQuery ? (
                  <button onClick={() => setSearchQuery('')} className="text-[#4A665B] hover:text-[#0C3B2E] dark:hover:text-white">
                    <X className="w-4 h-4" />
                  </button>
                ) : null}
              </div>
            </div>

            {/* Filters Grid */}
            <div className="p-4 rounded-2xl bg-[#F4F6F0]/80 dark:bg-[#07241C]/80 border border-[#6D9773]/20 space-y-3">
              <div className="flex items-center justify-between text-xs font-bold text-[#0C3B2E] dark:text-white">
                <span className="flex items-center gap-1.5">
                  <Filter className="w-3.5 h-3.5 text-[#6D9773]" />
                  Additional Filters
                </span>
                <button onClick={resetAllFilters} className="text-[11px] text-[#6D9773] hover:underline">
                  Clear Filters
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                <div className="relative">
                  <label className="text-[10px] font-bold uppercase text-[#4A665B] dark:text-[#A3B8AD] block mb-1">
                    Main Health Issue
                  </label>
                  <select
                    value={healthCategory}
                    onChange={(e) => setHealthCategory(e.target.value)}
                    className="w-full appearance-none px-3 py-2 rounded-xl bg-white dark:bg-[#0C3B2E] border border-[#6D9773]/30 text-xs font-semibold text-[#0C3B2E] dark:text-white outline-none cursor-pointer"
                  >
                    <option value="All">All Health Issues</option>
                    <option value="RESPIRATORY">Cough, Cold & Breathing</option>
                    <option value="ANTI INFECTIVES">Infections & Antibiotics</option>
                    <option value="GASTRO INTESTINAL">Stomach & Digestion</option>
                    <option value="DERMA">Skin & Allergies</option>
                  </select>
                  <ChevronDown className="w-3.5 h-3.5 absolute right-3 bottom-2.5 text-[#6D9773] pointer-events-none" />
                </div>

                <div className="relative">
                  <label className="text-[10px] font-bold uppercase text-[#4A665B] dark:text-[#A3B8AD] block mb-1">
                    Type of Medicine
                  </label>
                  <select
                    value={medicineType}
                    onChange={(e) => setMedicineType(e.target.value)}
                    className="w-full appearance-none px-3 py-2 rounded-xl bg-white dark:bg-[#0C3B2E] border border-[#6D9773]/30 text-xs font-semibold text-[#0C3B2E] dark:text-white outline-none cursor-pointer"
                  >
                    <option value="All">Any Form</option>
                    <option value="Tablets & Capsules">Tablets & Capsules</option>
                    <option value="Syrups & Liquids">Syrups & Liquids</option>
                    <option value="Creams & Ointments">Creams & Ointments</option>
                  </select>
                  <ChevronDown className="w-3.5 h-3.5 absolute right-3 bottom-2.5 text-[#6D9773] pointer-events-none" />
                </div>

                <div className="relative">
                  <label className="text-[10px] font-bold uppercase text-[#4A665B] dark:text-[#A3B8AD] block mb-1">
                    Habit-Forming / Addictive?
                  </label>
                  <select
                    value={habitSafety}
                    onChange={(e) => setHabitSafety(e.target.value)}
                    className="w-full appearance-none px-3 py-2 rounded-xl bg-white dark:bg-[#0C3B2E] border border-[#6D9773]/30 text-xs font-semibold text-[#0C3B2E] dark:text-white outline-none cursor-pointer"
                  >
                    <option value="All">Show All</option>
                    <option value="No">Safe / Non-Habit Forming</option>
                    <option value="Yes">Habit-Forming Medicines</option>
                  </select>
                  <ChevronDown className="w-3.5 h-3.5 absolute right-3 bottom-2.5 text-[#6D9773] pointer-events-none" />
                </div>

                <div className="relative">
                  <label className="text-[10px] font-bold uppercase text-[#4A665B] dark:text-[#A3B8AD] block mb-1">
                    Avoid Side Effects
                  </label>
                  <select
                    value={avoidSideEffect}
                    onChange={(e) => setAvoidSideEffect(e.target.value)}
                    className="w-full appearance-none px-3 py-2 rounded-xl bg-white dark:bg-[#0C3B2E] border border-[#6D9773]/30 text-xs font-semibold text-[#0C3B2E] dark:text-white outline-none cursor-pointer"
                  >
                    <option value="All">Don&apos;t Exclude</option>
                    <option value="Non-Drowsy">Non-Drowsy (No Sleepiness)</option>
                    <option value="No Nausea">No Stomach Upset / Nausea</option>
                  </select>
                  <ChevronDown className="w-3.5 h-3.5 absolute right-3 bottom-2.5 text-[#6D9773] pointer-events-none" />
                </div>
              </div>
            </div>

            {/* Results Counter Header */}
            <div className="flex items-center justify-between pt-1">
              <span className="text-sm font-bold text-[#0C3B2E] dark:text-white">
                Found <span className="text-[#6D9773] font-black">{totalResults}</span> total medicines 
                {totalResults > 0 && (
                  <span className="text-xs text-[#4A665B] dark:text-[#A3B8AD] font-normal ml-1">
                    (Showing {(currentPage - 1) * pageSize + 1}–{Math.min(currentPage * pageSize, totalResults)})
                  </span>
                )}
              </span>
              <span className="text-xs font-bold text-[#6D9773]">
                Page {currentPage} of {totalPages}
              </span>
            </div>

            {/* Direct Match Callout */}
            {isDirectNameMatch && currentPage === 1 && (
              <div className="p-4 rounded-2xl bg-[#0C3B2E] text-white flex items-center justify-between border border-[#6D9773]/40 shadow-md">
                <div className="flex items-center space-x-3">
                  <div className="w-8 h-8 rounded-xl bg-[#6D9773] text-[#FFBA00] flex items-center justify-center">
                    <Pill className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="font-extrabold text-sm text-[#FFBA00]">Direct Brand Match Found</h4>
                    <p className="text-xs text-[#A3B8AD]">Original medicine displayed first along with alternative brand substitutes below.</p>
                  </div>
                </div>
              </div>
            )}

            {/* Result Cards List */}
            <div className="space-y-3">
              {isLoading ? (
                <div className="p-10 text-center text-sm font-bold text-[#6D9773]">Retrieving matching documents...</div>
              ) : results.length === 0 ? (
                <div className="p-10 text-center rounded-3xl bg-[#F4F6F0] dark:bg-[#07241C] border border-[#6D9773]/20 space-y-2">
                  <ShieldAlert className="w-8 h-8 mx-auto text-[#BB8A52]" />
                  <h3 className="font-black text-base text-[#0C3B2E] dark:text-white">No matching medicines found</h3>
                  <p className="text-xs text-[#4A665B] dark:text-[#A3B8AD]">
                    Try pressing Enter to search or switching search mode.
                  </p>
                </div>
              ) : (
                results.map((med, index) => {
                  const currentFeedback = relevanceFeedback[med.id];
                  const isPrimaryHit = med.isPrimaryNameHit && currentPage === 1;

                  return (
                    <div
                      key={med.id || index}
                      className={`p-4 sm:p-5 rounded-3xl bg-[#F4F6F0] dark:bg-[#07241C] border transition-all flex flex-col space-y-3 ${
                        isPrimaryHit
                          ? 'border-2 border-[#FFBA00] shadow-lg bg-white dark:bg-[#0C3B2E]' 
                          : index === 0 && currentPage === 1
                          ? 'border-2 border-[#6D9773] shadow-md bg-white dark:bg-[#0C3B2E]' 
                          : 'border-[#6D9773]/20'
                      }`}
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div className="flex items-start space-x-3">
                          <div className="w-10 h-10 rounded-2xl bg-[#0C3B2E] text-[#FFBA00] flex items-center justify-center font-black text-base shrink-0 uppercase">
                            {med.clean_name.charAt(0)}
                          </div>

                          <div className="space-y-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <h3 className="text-base font-black text-[#0C3B2E] dark:text-white leading-tight capitalize">
                                {med.clean_name}
                              </h3>
                              
                              {isPrimaryHit && (
                                <span className="px-2 py-0.5 rounded-full text-[10px] font-black uppercase bg-[#FFBA00] text-[#0C3B2E] shadow-sm">
                                  Exact Brand Match
                                </span>
                              )}

                              <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase bg-[#6D9773]/20 text-[#6D9773] border border-[#6D9773]/30">
                                {med.type || 'Tablet/Capsule'}
                              </span>

                              {med.habit_forming.toLowerCase() === 'no' ? (
                                <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30 flex items-center gap-1">
                                  <ShieldCheck className="w-3 h-3" /> Non-Habit
                                </span>
                              ) : (
                                <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase bg-amber-500/15 text-amber-600 border border-amber-500/30 flex items-center gap-1">
                                  <AlertCircle className="w-3 h-3" /> Habit Risk
                                </span>
                              )}
                            </div>

                            <p className="text-xs font-semibold text-[#4A665B] dark:text-[#A3B8AD]">
                              <strong className="text-[#0C3B2E] dark:text-white">What it helps:</strong> {med.uses_str}
                            </p>

                            <p className="text-[11px] text-[#4A665B] dark:text-[#A3B8AD]">
                              <strong className="text-[#0C3B2E] dark:text-white">Possible Side Effects:</strong> {med.side_effects_str}
                            </p>
                          </div>
                        </div>

                        {/* Right Metadata & Feedback */}
                        <div className="flex sm:flex-col items-center sm:items-end justify-between gap-2 shrink-0 border-t sm:border-t-0 pt-2 sm:pt-0 border-[#6D9773]/20">
                          <div className="text-left sm:text-right">
                            <div className="text-xs font-black text-[#6D9773] flex items-center space-x-1 sm:justify-end">
                              <Zap className="w-3 h-3 text-[#FFBA00]" />
                              <span>{med.match_percentage}% Match Score</span>
                            </div>
                            <span className="text-[10px] text-[#4A665B] dark:text-[#A3B8AD] block">
                              Dose: {med.dosage_info}
                            </span>
                          </div>

                          <div className="flex items-center space-x-1.5 bg-white dark:bg-[#0C3B2E] p-1 rounded-xl border border-[#6D9773]/30">
                            <span className="text-[10px] font-bold text-[#4A665B] dark:text-[#A3B8AD] px-1 hidden sm:inline">
                              Relevance:
                            </span>

                            <button
                              onClick={() => handleFeedback(med.id, 'relevant')}
                              title="Mark as Relevant for Rocchio Feedback"
                              className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all flex items-center gap-1 ${
                                currentFeedback === 'relevant'
                                  ? 'bg-[#6D9773] text-white shadow-sm'
                                  : 'text-[#4A665B] dark:text-[#A3B8AD] hover:bg-[#6D9773]/15'
                              }`}
                            >
                              <Check className="w-3 h-3 text-[#FFBA00]" />
                              <span>Relevant</span>
                            </button>

                            <button
                              onClick={() => handleFeedback(med.id, 'irrelevant')}
                              title="Mark as Irrelevant for Rocchio Feedback"
                              className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all flex items-center gap-1 ${
                                currentFeedback === 'irrelevant'
                                  ? 'bg-amber-600 text-white shadow-sm'
                                  : 'text-[#4A665B] dark:text-[#A3B8AD] hover:bg-amber-500/15'
                              }`}
                            >
                              <X className="w-3 h-3 text-amber-300" />
                              <span>Not Relevant</span>
                            </button>
                          </div>
                        </div>
                      </div>

                      {/* Interactive Alternatives */}
                      {med.alternatives && med.alternatives.length > 0 && (
                        <div className="pt-2.5 border-t border-[#6D9773]/20 flex flex-wrap items-center gap-2">
                          <span className="text-[11px] font-bold text-[#0C3B2E] dark:text-white flex items-center gap-1">
                            <RefreshCw className="w-3 h-3 text-[#6D9773]" />
                            Alternative Substitutes:
                          </span>
                          <div className="flex flex-wrap items-center gap-1.5">
                            {med.alternatives.map((alt, altIdx) => (
                              <button
                                key={altIdx}
                                onClick={() => {
                                  setSearchType('Medicine');
                                  setSearchQuery(alt);
                                }}
                                title={`Search substitute medicine: ${alt}`}
                                className="px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-[#6D9773]/15 hover:bg-[#6D9773] hover:text-white text-[#0C3B2E] dark:text-[#F4F6F0] border border-[#6D9773]/30 transition-all flex items-center space-x-1 group"
                              >
                                <span>{alt}</span>
                                <ArrowRight className="w-3 h-3 text-[#FFBA00] opacity-0 group-hover:opacity-100 transition-opacity" />
                              </button>
                            ))}
                          </div>
                        </div>
                      )}

                    </div>
                  );
                })
              )}
            </div>

            {/* Google-Style Pagination */}
            {totalPages > 1 && (
              <div className="pt-6 border-t border-[#6D9773]/20 flex flex-col items-center space-y-3">
                <div className="flex items-center space-x-1 font-black text-2xl tracking-wider text-[#0C3B2E] dark:text-white select-none">
                  <span className="text-[#0C3B2E] dark:text-white">M</span>
                  {renderPageNumbers().map((p) => (
                    <span 
                      key={p} 
                      className={p === currentPage ? "text-[#FFBA00]" : "text-[#6D9773]/60"}
                    >
                      e
                    </span>
                  ))}
                  <span className="text-[#6D9773]">d</span>
                  <span className="text-[#FFBA00]">IR</span>
                </div>

                <div className="flex items-center space-x-1 sm:space-x-2">
                  <button
                    onClick={() => handlePageChange(currentPage - 1)}
                    disabled={currentPage === 1}
                    className="p-2 rounded-xl border border-[#6D9773]/30 text-xs font-bold text-[#0C3B2E] dark:text-white hover:bg-[#6D9773]/20 disabled:opacity-40 disabled:cursor-not-allowed transition-all flex items-center space-x-1"
                  >
                    <ChevronLeft className="w-4 h-4 text-[#6D9773]" />
                    <span className="hidden sm:inline">Previous</span>
                  </button>

                  {renderPageNumbers().map((pageNum) => (
                    <button
                      key={pageNum}
                      onClick={() => handlePageChange(pageNum)}
                      className={`w-9 h-9 sm:w-10 sm:h-10 rounded-xl text-xs sm:text-sm font-extrabold transition-all border ${
                        pageNum === currentPage
                          ? 'bg-[#0C3B2E] dark:bg-[#6D9773] text-[#FFBA00] border-[#FFBA00] shadow-md scale-105'
                          : 'border-[#6D9773]/30 text-[#0C3B2E] dark:text-white hover:bg-[#6D9773]/20'
                      }`}
                    >
                      {pageNum}
                    </button>
                  ))}

                  <button
                    onClick={() => handlePageChange(currentPage + 1)}
                    disabled={currentPage === totalPages}
                    className="p-2 rounded-xl border border-[#6D9773]/30 text-xs font-bold text-[#0C3B2E] dark:text-white hover:bg-[#6D9773]/20 disabled:opacity-40 disabled:cursor-not-allowed transition-all flex items-center space-x-1"
                  >
                    <span className="hidden sm:inline">Next</span>
                    <ChevronRight className="w-4 h-4 text-[#6D9773]" />
                  </button>
                </div>
              </div>
            )}

          </div>

          <div className="pt-4 border-t border-[#6D9773]/20 flex items-center justify-between text-xs text-[#4A665B] dark:text-[#A3B8AD]">
            <span>Medicine IR System — Press Enter to trigger search</span>
            <span className="font-mono font-semibold text-[#6D9773]">Vector Space Engine</span>
          </div>
        </main>
      </section>
    </div>
  );
}