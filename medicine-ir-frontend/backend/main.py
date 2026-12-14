import os
import sys
import re
import math
from fastapi import FastAPI, Query
from fastapi.middleware.cors import CORSMiddleware

sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from ir_engine.search_engine import MedicineSearchEngine
from nlp_advanced.query_expansion import QueryExpander

app = FastAPI(title="Medicine Information Retrieval API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

CSV_PATH = os.path.join(os.path.dirname(__file__), "cleaned_medicines (4).csv")
engine = MedicineSearchEngine(CSV_PATH, max_docs=None)
expander = QueryExpander()

@app.on_event("startup")
def startup():
    print("Loading full A-Z dataset and fitting TF-IDF model...")
    engine.load()
    print("IR Engine ready!")

def parse_substitutes(substitutes_raw: str) -> list[str]:
    """Helper to split substitute string into clean list of alternatives."""
    if not substitutes_raw or substitutes_raw.strip().upper() in ("NA", "NONE", "NOT SPECIFIED"):
        return []
    raw_list = re.split(r"[|,]", substitutes_raw)
    clean_list = [s.strip() for s in raw_list if s.strip() and s.strip().upper() != "NA"]
    return clean_list[:5]

@app.get("/api/search")
def search(
    q: str = Query(..., description="Symptom or medicine name search"),
    search_type: str = Query("All", description="Search mode: 'All', 'Symptom', 'Medicine'"),
    therapeutic_class: str = Query("All"),
    chemical_class: str = Query("All"),
    action_class: str = Query("All"),
    habit_forming: str = Query("All"),
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100)
):
    if not q.strip():
        return {
            "raw_query": q,
            "expanded_query": "",
            "search_type": search_type,
            "is_direct_name_match": False,
            "total": 0,
            "page": page,
            "page_size": page_size,
            "total_pages": 0,
            "results": []
        }

    clean_q = q.strip().lower()
    is_direct_name_match = False

    # -------------------------------------------------------------
    # 1. PROCESS QUERY BASED ON SEARCH TYPE MODE
    # -------------------------------------------------------------
    if search_type.lower() == "medicine":
        # MEDICINE MODE: Direct lookup, no symptom thesaurus expansion
        expanded_q = q.strip()
        boolean_filter = None
        if therapeutic_class != "All":
            boolean_filter = f"category:{therapeutic_class}"
    elif search_type.lower() == "symptom":
        # SYMPTOM MODE: Parse negation ('without') and expand via thesaurus
        parsed_q = re.sub(r"\bwithout\b", "NOT", q, flags=re.IGNORECASE)
        expanded_q = expander.expand_query(parsed_q)
        boolean_filter = None
        if therapeutic_class != "All":
            boolean_filter = f"({expanded_q}) AND category:{therapeutic_class}"
    else:
        # AUTO-DETECT MODE ('All')
        parsed_q = re.sub(r"\bwithout\b", "NOT", q, flags=re.IGNORECASE)
        expanded_q = expander.expand_query(parsed_q)
        boolean_filter = None
        if therapeutic_class != "All":
            boolean_filter = f"({expanded_q}) AND category:{therapeutic_class}"

    # -------------------------------------------------------------
    # 2. EXECUTE IR SEARCH PIPELINE
    # -------------------------------------------------------------
    raw_results = engine.search(
        query=expanded_q, 
        top_k=2000, 
        boolean_filter=boolean_filter,
        target_category=None if therapeutic_class == "All" else therapeutic_class
    )

    # -------------------------------------------------------------
    # 3. FILTER RESULTS ACCORDING TO SEARCH TYPE & ATTRIBUTES
    # -------------------------------------------------------------
    filtered_results = []

    for item in raw_results:
        med_name = item.get("medicine_name", "").lower()
        substitutes_str = item.get("substitutes", "").lower()

        # Parse substitute chips
        item["alternatives"] = parse_substitutes(item.get("substitutes", ""))

        # Check if query matches medicine name directly
        if clean_q in med_name or med_name in clean_q:
            item["is_primary_name_hit"] = True
            is_direct_name_match = True
        else:
            item["is_primary_name_hit"] = False

        # STRICT MODE FILTERING:
        if search_type.lower() == "medicine":
            # Must match medicine name or substitutes
            if clean_q not in med_name and clean_q not in substitutes_str and not item["is_primary_name_hit"]:
                continue

        # Dataset attribute filters
        if chemical_class != "All" and chemical_class.lower() not in item.get("chemical_class", "").lower():
            continue
        if action_class != "All" and action_class.lower() not in item.get("action_class", "").lower():
            continue
        if habit_forming != "All" and item.get("habit_forming", "").lower() != habit_forming.lower():
            continue

        filtered_results.append(item)

    # Re-sort to place direct name hits at the top if searching for medicines
    if is_direct_name_match or search_type.lower() == "medicine":
        filtered_results.sort(key=lambda x: 0 if x.get("is_primary_name_hit") else 1)

    total = len(filtered_results)
    total_pages = math.ceil(total / page_size) if total > 0 else 1
    start_idx = (page - 1) * page_size
    end_idx = start_idx + page_size
    paged_results = filtered_results[start_idx:end_idx]

    return {
        "raw_query": q,
        "expanded_query": expanded_q,
        "search_type": search_type,
        "is_direct_name_match": is_direct_name_match,
        "total": total,
        "page": page,
        "page_size": page_size,
        "total_pages": total_pages,
        "results": paged_results
    }