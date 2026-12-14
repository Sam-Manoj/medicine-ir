import { MEDICINE_CORPUS } from './data';

const BACKEND_URL = 'http://localhost:8000/api/search';

function getMedicineType(med) {
  const name = (med.clean_name || '').toLowerCase();
  const dosage = (med.dosage_info || '').toLowerCase();
  
  if (name.includes('syrup') || name.includes('suspension') || name.includes('liquid')) return 'Syrups & Liquids';
  if (name.includes('cream') || name.includes('ointment') || name.includes('gel')) return 'Creams & Ointments';
  return 'Tablets & Capsules';
}

function parseSubstitutesLocal(subStr) {
  if (!subStr || subStr.toUpperCase() === 'NA') return [];
  return subStr.split(/[|,]/).map(s => s.trim()).filter(s => s && s.toUpperCase() !== 'NA').slice(0, 5);
}

export async function fetchMedicineSearch({ 
  query, 
  searchType = 'All',
  healthCategory = 'All', 
  medicineType = 'All',
  habitSafety = 'All',
  avoidSideEffect = 'All',
  page = 1,
  pageSize = 20 
}) {
  try {
    const params = new URLSearchParams({
      q: query,
      search_type: searchType,
      category: healthCategory,
      page: page.toString(),
      page_size: pageSize.toString(),
    });

    const response = await fetch(`${BACKEND_URL}?${params.toString()}`, {
      method: 'GET',
      headers: { 'Content-Type': 'application/json' },
    });

    if (!response.ok) throw new Error('Backend server error');

    const data = await response.json();
    let apiResults = data.results.map(item => ({
      id: item.doc_id,
      clean_name: item.medicine_name,
      dosage_info: item.dosage_info || 'Standard Dose',
      uses_str: item.uses,
      side_effects_str: item.side_effects,
      substitutes_str: item.substitutes || 'None listed',
      alternatives: item.alternatives || parseSubstitutesLocal(item.substitutes),
      isPrimaryNameHit: item.is_primary_name_hit || false,
      habit_forming: item.habit_forming || 'No',
      therapeutic_class: item.therapeutic_class || 'GENERAL',
      type: getMedicineType({ clean_name: item.medicine_name, dosage_info: item.dosage_info }),
      match_percentage: Math.round((item.score || 0.7) * 100),
    }));

    if (medicineType !== 'All') {
      apiResults = apiResults.filter(med => med.type === medicineType);
    }
    if (habitSafety !== 'All') {
      apiResults = apiResults.filter(med => med.habit_forming.toLowerCase() === habitSafety.toLowerCase());
    }
    if (avoidSideEffect === 'Non-Drowsy') {
      apiResults = apiResults.filter(med => !med.side_effects_str.toLowerCase().includes('sleepiness') && !med.side_effects_str.toLowerCase().includes('drowsiness'));
    } else if (avoidSideEffect === 'No Nausea') {
      apiResults = apiResults.filter(med => !med.side_effects_str.toLowerCase().includes('nausea') && !med.side_effects_str.toLowerCase().includes('vomiting'));
    }

    return {
      results: apiResults,
      total: data.total || apiResults.length,
      page: data.page || page,
      totalPages: data.total_pages || Math.ceil((data.total || apiResults.length) / pageSize),
      expandedQuery: data.expanded_query,
      isDirectNameMatch: data.is_direct_name_match || false,
      isLiveBackend: true,
    };
  } catch {
    // Offline Local Fallback Logic
    const cleanQ = query.toLowerCase().trim();
    let includeTerms = [];
    let excludeTerms = [];

    if (query.toLowerCase().includes('without')) {
      const parts = query.toLowerCase().split(/\bwithout\b/);
      includeTerms = parts[0].trim().split(/\s+/).filter(Boolean);
      excludeTerms = parts[1].trim().split(/\s+/).filter(Boolean);
    } else {
      includeTerms = query.toLowerCase().trim().split(/\s+/).filter(Boolean);
    }

    let isDirectHit = false;

    const filtered = MEDICINE_CORPUS.filter(med => {
      const nameLower = med.clean_name.toLowerCase();
      const substitutesLower = (med.substitutes_str || '').toLowerCase();
      if (nameLower.includes(cleanQ)) isDirectHit = true;

      if (searchType === 'Medicine') {
        if (!nameLower.includes(cleanQ) && !substitutesLower.includes(cleanQ)) return false;
      } else if (searchType === 'Symptom') {
        const text = `${med.uses_str} ${med.symptoms ? med.symptoms.join(' ') : ''}`.toLowerCase();
        const matchesInclude = includeTerms.length === 0 || includeTerms.some(term => text.includes(term));
        const matchesExclude = excludeTerms.some(term => text.includes(term));
        if (!matchesInclude || matchesExclude) return false;
      } else {
        const text = `${med.clean_name} ${med.uses_str} ${med.symptoms ? med.symptoms.join(' ') : ''}`.toLowerCase();
        const matchesInclude = includeTerms.length === 0 || includeTerms.some(term => text.includes(term));
        const matchesExclude = excludeTerms.some(term => text.includes(term));
        if (!matchesInclude || matchesExclude) return false;
      }

      if (healthCategory !== 'All' && med.therapeutic_class !== healthCategory) return false;
      const medType = getMedicineType(med);
      if (medicineType !== 'All' && medType !== medicineType) return false;
      if (habitSafety !== 'All' && med.habit_forming.toLowerCase() !== habitSafety.toLowerCase()) return false;

      const sideEffects = (med.side_effects_str || '').toLowerCase();
      if (avoidSideEffect === 'Non-Drowsy' && (sideEffects.includes('sleepiness') || sideEffects.includes('drowsiness'))) return false;
      if (avoidSideEffect === 'No Nausea' && (sideEffects.includes('nausea') || sideEffects.includes('vomiting'))) return false;

      return true;
    }).map(med => ({
      ...med,
      type: getMedicineType(med),
      alternatives: parseSubstitutesLocal(med.substitutes_str),
      isPrimaryNameHit: med.clean_name.toLowerCase().includes(cleanQ)
    }));

    const total = filtered.length;
    const totalPages = Math.ceil(total / pageSize) || 1;
    const start = (page - 1) * pageSize;
    const pagedResults = filtered.slice(start, start + pageSize);

    return {
      results: pagedResults,
      total: total,
      page: page,
      totalPages: totalPages,
      expandedQuery: query.replace(/\bwithout\b/gi, 'NOT'),
      isDirectNameMatch: isDirectHit,
      isLiveBackend: false,
    };
  }
}