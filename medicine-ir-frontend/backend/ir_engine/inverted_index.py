"""
inverted_index.py — Inverted Index Builder
==========================================
"""

from __future__ import annotations

import csv
import logging
import re
from collections import defaultdict
from dataclasses import dataclass
from pathlib import Path
from typing import Optional

from .preprocessor import normalize_token

logger = logging.getLogger(__name__)


@dataclass
class MedicineDoc:
    """Lightweight representation of one row in the CSV."""
    doc_id: int
    clean_name: str
    dosage_info: str
    uses_str: str
    side_effects_str: str
    substitutes_str: str
    chemical_class: str
    habit_forming: str
    therapeutic_class: str
    action_class: str
    uses_processed: str
    side_effects_processed: str
    search_text: str

    def to_dict(self) -> dict:
        return {
            "doc_id": self.doc_id,
            "clean_name": self.clean_name,
            "dosage_info": self.dosage_info,
            "uses": self.uses_str,
            "side_effects": self.side_effects_str,
            "substitutes": self.substitutes_str,
            "chemical_class": self.chemical_class,
            "habit_forming": self.habit_forming,
            "therapeutic_class": self.therapeutic_class,
            "action_class": self.action_class,
        }


class InvertedIndex:
    def __init__(self) -> None:
        self.term_index: dict[str, set[int]] = defaultdict(set)
        self.category_index: dict[str, set[int]] = defaultdict(set)
        self.docs: dict[int, MedicineDoc] = {}
        self.corpus_texts: list[str] = []
        self.doc_id_to_pos: dict[int, int] = {}
        self.pos_to_doc_id: dict[int, int] = {}
        self._built: bool = False

    def build_from_csv(
        self,
        csv_path: str | Path,
        max_docs: Optional[int] = None,
    ) -> None:
        csv_path = Path(csv_path)
        if not csv_path.exists():
            raise FileNotFoundError(f"CSV not found: {csv_path}")

        logger.info("Building inverted index from %s …", csv_path.name)

        # Count total rows for strided sampling if max_docs is provided
        total_rows = 0
        if max_docs is not None:
            with open(csv_path, "r", encoding="utf-8", errors="ignore") as fh:
                total_rows = sum(1 for _ in fh) - 1

        stride = 1
        if max_docs is not None and total_rows > max_docs:
            stride = max(1, total_rows // max_docs)

        pos = 0
        row_count = 0

        with open(csv_path, "r", encoding="utf-8", errors="ignore") as fh:
            reader = csv.DictReader(fh)
            for row in reader:
                # Apply striding across A-Z if sampling
                if max_docs is not None and (row_count % stride != 0):
                    row_count += 1
                    continue

                if max_docs is not None and pos >= max_docs:
                    break

                doc_id = int(row["id"])
                doc = MedicineDoc(
                    doc_id=doc_id,
                    clean_name=row.get("clean_name", "").strip(),
                    dosage_info=row.get("dosage_info", "").strip(),
                    uses_str=row.get("uses_str", "").strip(),
                    side_effects_str=row.get("side_effects_str", "").strip(),
                    substitutes_str=row.get("substitutes_str", "").strip(),
                    chemical_class=row.get("chemical_class", "").strip(),
                    habit_forming=row.get("habit_forming", "").strip(),
                    therapeutic_class=row.get("therapeutic_class", "").strip(),
                    action_class=row.get("action_class", "").strip(),
                    uses_processed=row.get("uses_processed", "").strip(),
                    side_effects_processed=row.get("side_effects_processed", "").strip(),
                    search_text=row.get("search_text", "").strip(),
                )

                self.docs[doc_id] = doc
                self.doc_id_to_pos[doc_id] = pos
                self.pos_to_doc_id[pos] = doc_id
                self.corpus_texts.append(doc.search_text)

                raw_tokens = re.findall(r"[a-z0-9]+", doc.search_text.lower())
                for token in raw_tokens:
                    if token:
                        self.term_index[token].add(doc_id)

                tc = doc.therapeutic_class.lower().strip()
                if tc:
                    self.category_index[tc].add(doc_id)

                pos += 1
                row_count += 1

        self._built = True
        logger.info(
            "Index built: %d docs | %d unique terms | %d categories",
            len(self.docs),
            len(self.term_index),
            len(self.category_index),
        )

    def get_docs_for_term(self, stemmed_term: str) -> set[int]:
        return self.term_index.get(stemmed_term, set())

    def get_docs_for_category(self, category: str) -> set[int]:
        category = category.lower().strip()
        if category in self.category_index:
            return self.category_index[category]
        result: set[int] = set()
        for cat_key, ids in self.category_index.items():
            if cat_key.startswith(category):
                result |= ids
        return result

    def get_all_doc_ids(self) -> set[int]:
        return set(self.docs.keys())

    @property
    def total_documents(self) -> int:
        return len(self.docs)

    def is_built(self) -> bool:
        return self._built