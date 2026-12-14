"""
ranking.py — Manual Ranking Module with Field-Isolated Symptom Matching
=======================================================================
Fixes field pollution where query terms in side_effects_str incorrectly 
boosted relevance for treated symptoms.
"""

from __future__ import annotations

import logging
import re
from dataclasses import dataclass
from typing import Optional

from .inverted_index import InvertedIndex, MedicineDoc
from .preprocessor import normalize_token, preprocess_query, BOOLEAN_KEYWORDS

logger = logging.getLogger(__name__)


@dataclass
class RankingWeights:
    tfidf_weight: float = 0.50
    exact_symptom_weight: float = 0.25
    multi_symptom_weight: float = 0.20
    name_match_weight: float = 0.05
    category_match_weight: float = 0.00

    def validate(self) -> None:
        total = (
            self.tfidf_weight
            + self.exact_symptom_weight
            + self.multi_symptom_weight
            + self.name_match_weight
            + self.category_match_weight
        )
        if not (0.99 <= total <= 1.01):
            raise ValueError(
                f"RankingWeights must sum to 1.0 (got {total:.4f})"
            )


DEFAULT_WEIGHTS = RankingWeights()


@dataclass
class RankedResult:
    doc_id: int
    clean_name: str
    uses: str
    side_effects: str
    dosage_info: str
    therapeutic_class: str
    action_class: str
    substitutes: str
    chemical_class: str
    habit_forming: str
    # Scores
    final_score: float
    tfidf_score: float
    exact_symptom_bonus: float
    multi_symptom_bonus: float
    name_match_bonus: float
    category_bonus: float

    def to_dict(self) -> dict:
        return {
            "doc_id": self.doc_id,
            "medicine_name": self.clean_name,
            "uses": self.uses,
            "side_effects": self.side_effects,
            "dosage_info": self.dosage_info,
            "therapeutic_class": self.therapeutic_class,
            "action_class": self.action_class,
            "chemical_class": self.chemical_class,
            "habit_forming": self.habit_forming,
            "substitutes": self.substitutes,
            "score": round(self.final_score, 4),
            "score_breakdown": {
                "tfidf": round(self.tfidf_score, 4),
                "exact_symptom_bonus": round(self.exact_symptom_bonus, 4),
                "multi_symptom_bonus": round(self.multi_symptom_bonus, 4),
                "name_match_bonus": round(self.name_match_bonus, 4),
                "category_bonus": round(self.category_bonus, 4),
            },
        }


class Ranker:
    def __init__(
        self,
        index: InvertedIndex,
        weights: Optional[RankingWeights] = None,
    ) -> None:
        self._index = index
        self._weights = weights or DEFAULT_WEIGHTS
        self._weights.validate()

    def rank(
        self,
        query: str,
        tfidf_scores: dict[int, float],
        top_k: int = 20,
        target_category: Optional[str] = None,
    ) -> list[RankedResult]:
        if not tfidf_scores:
            return []

        # Extract plain query terms (excluding boolean keywords)
        query_tokens = [
            t for t in preprocess_query(query, preserve_boolean=False)
            if t.upper() not in BOOLEAN_KEYWORDS
        ]

        norm_category = target_category.lower().strip() if target_category else ""
        w = self._weights
        raw_results: list[tuple[float, RankedResult]] = []

        for doc_id, tfidf_score in tfidf_scores.items():
            doc = self._index.docs.get(doc_id)
            if doc is None:
                continue

            # 1. Exact symptom match bonus (checks USES only)
            exact_bonus = self._exact_symptom_bonus(doc, query_tokens)

            # 2. Multi-symptom coverage bonus (checks USES only, ignores side effects)
            multi_bonus = self._multi_symptom_bonus(doc, query_tokens)

            # 3. Name match bonus
            name_bonus = self._name_match_bonus(doc, query_tokens)

            # 4. Category alignment bonus
            cat_bonus = self._category_bonus(doc, norm_category)

            # 5. Side-effect Conflict Penalty (penalty if query symptom is in side effects but NOT in uses)
            conflict_penalty = self._side_effect_conflict_penalty(doc, query_tokens)

            # Weighted sum calculation
            weighted_score = (
                w.tfidf_weight          * tfidf_score
                + w.exact_symptom_weight  * exact_bonus
                + w.multi_symptom_weight  * multi_bonus
                + w.name_match_weight     * name_bonus
                + w.category_match_weight * cat_bonus
            )

            # Apply side-effect penalty deduction
            final_score = max(0.0, weighted_score - conflict_penalty)

            result = RankedResult(
                doc_id=doc_id,
                clean_name=doc.clean_name,
                uses=doc.uses_str,
                side_effects=doc.side_effects_str,
                dosage_info=doc.dosage_info,
                therapeutic_class=doc.therapeutic_class,
                action_class=doc.action_class,
                chemical_class=doc.chemical_class,
                habit_forming=doc.habit_forming,
                substitutes=doc.substitutes_str,
                final_score=final_score,
                tfidf_score=tfidf_score,
                exact_symptom_bonus=exact_bonus,
                multi_symptom_bonus=multi_bonus,
                name_match_bonus=name_bonus,
                category_bonus=cat_bonus,
            )
            raw_results.append((final_score, result))

        # Sort descending by final score
        raw_results.sort(key=lambda x: x[0], reverse=True)

        top_results = [r for _, r in raw_results[:top_k]]
        self._normalise_scores(top_results)

        return top_results

    def _exact_symptom_bonus(
        self, doc: MedicineDoc, query_tokens: list[str]
    ) -> float:
        """Checks ONLY uses_processed and uses_str (NOT side_effects)."""
        uses_text = f"{doc.uses_processed} {doc.uses_str}".lower()
        for qt in query_tokens:
            if qt in uses_text:
                return 1.0
        return 0.0

    def _multi_symptom_bonus(
        self, doc: MedicineDoc, query_tokens: list[str]
    ) -> float:
        """
        Calculates symptom coverage ONLY against uses_processed + uses_str.
        Prevents side-effects from contributing to multi-symptom coverage.
        """
        if not query_tokens:
            return 0.0

        uses_text = f"{doc.uses_processed} {doc.uses_str}".lower()
        matched = sum(1 for qt in query_tokens if qt in uses_text)
        return matched / len(query_tokens)

    def _name_match_bonus(
        self, doc: MedicineDoc, query_tokens: list[str]
    ) -> float:
        name_lower = doc.clean_name.lower()
        for qt in query_tokens:
            if qt in name_lower:
                return 1.0
        return 0.0

    def _category_bonus(
        self, doc: MedicineDoc, target_category: str
    ) -> float:
        if not target_category:
            return 0.0
        doc_cat = doc.therapeutic_class.lower()
        return 1.0 if target_category in doc_cat else 0.0

    def _side_effect_conflict_penalty(
        self, doc: MedicineDoc, query_tokens: list[str]
    ) -> float:
        """
        Deducts points if a query symptom exists in side_effects_str 
        but is missing from uses_str / uses_processed.
        """
        uses_text = f"{doc.uses_processed} {doc.uses_str}".lower()
        side_effects_text = f"{doc.side_effects_processed} {doc.side_effects_str}".lower()

        penalty = 0.0
        for qt in query_tokens:
            if qt in side_effects_text and qt not in uses_text:
                penalty += 0.35  # Substantial 35% penalty per conflicting symptom term

        return penalty

    @staticmethod
    def _normalise_scores(results: list[RankedResult]) -> None:
        if not results:
            return
        max_score = max(r.final_score for r in results)
        min_score = min(r.final_score for r in results)
        span = max_score - min_score
        for r in results:
            if span == 0:
                r.final_score = 1.0
            else:
                r.final_score = (r.final_score - min_score) / span