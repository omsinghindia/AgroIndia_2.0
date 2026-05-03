"""Optional Plant.id (Kindwise) health assessment — needs PLANT_ID_API_KEY; see https://web.plant.id/"""

from __future__ import annotations

import base64
from typing import Any, Dict, List, Optional

import requests

PLANT_ID_HEALTH_URL = "https://api.plant.id/v3/health_assessment"


def plant_id_health_assessment(
    image_bytes: bytes, api_key: str, *, timeout: int = 55
) -> Optional[Dict[str, Any]]:
    if not api_key or not image_bytes:
        return None
    images = [base64.b64encode(image_bytes).decode("ascii")]
    try:
        r = requests.post(
            PLANT_ID_HEALTH_URL,
            params={"details": "description,treatment,url,common_names"},
            headers={"Api-Key": api_key, "Content-Type": "application/json"},
            json={"images": images},
            timeout=timeout,
        )
        if not r.ok:
            return None
        return r.json()
    except requests.RequestException:
        return None


def _flatten_treatment(treat: Any) -> str:
    if not treat or not isinstance(treat, dict):
        return ""
    lines: List[str] = []
    for key, val in treat.items():
        if isinstance(val, list):
            joined = " ".join(str(x) for x in val)
            if joined:
                lines.append(f"{key.replace('_', ' ').title()}: {joined}")
        elif val:
            lines.append(f"{key.replace('_', ' ').title()}: {val}")
    return "\n".join(lines)


def format_plant_id_response(data: Dict[str, Any]) -> Optional[Dict[str, Any]]:
    """Map Plant.id JSON to the same shape as /Crop_Diseas (plus prediction_source)."""
    result = data.get("result")
    if not isinstance(result, dict):
        return None

    is_healthy = result.get("is_healthy") or {}
    healthy_prob = float(is_healthy.get("probability") or 0.0)
    healthy_binary = is_healthy.get("binary")

    suggestions = (result.get("disease") or {}).get("suggestions") or []
    if not isinstance(suggestions, list):
        suggestions = []

    suggestions = sorted(
        suggestions,
        key=lambda s: float(s.get("probability") or 0.0),
        reverse=True,
    )

    top_predictions: List[Dict[str, Any]] = []
    for s in suggestions[:8]:
        name = s.get("name") or "Unknown"
        p = float(s.get("probability") or 0.0)
        top_predictions.append(
            {
                "class": name,
                "label": name,
                "confidence": round(p, 4),
            }
        )

    # Primary label: strongest specific suggestion, or healthy
    best = suggestions[0] if suggestions else None
    best_p = float(best.get("probability") or 0.0) if best else 0.0

    if not suggestions:
        diseas = "No disease suggestions (cloud)"
        step_parts = [
            f"Plant.id did not return ranked issues for this photo (healthy signal ~{healthy_prob:.0%}). "
            "Try a closer, well-lit leaf photo, or verify API credits."
        ]
    elif healthy_binary is True and best_p < 0.12:
        diseas = "Likely healthy (cloud assessment)"
        step_parts = [
            f"Plant.id estimates about {healthy_prob:.0%} confidence that the plant looks healthy. "
            "If you still see damage, upload a sharp close-up of affected leaves."
        ]
    else:
        diseas = (best.get("name") if best else None) or "See suggestions below"
        step_parts = []
        if healthy_binary is False:
            step_parts.append(
                f"Plant health signal: looks unhealthy (~{(1.0 - healthy_prob) * 100:.0f}% concern from the healthy-vs-sick check)."
            )
        for s in suggestions[:4]:
            if s.get("redundant") and float(s.get("probability") or 0) < 0.08:
                continue
            det = s.get("details") or {}
            title = s.get("name") or "Suggestion"
            desc = (det.get("description") or "").strip()
            treat = _flatten_treatment(det.get("treatment"))
            prob = float(s.get("probability") or 0.0)
            chunk = f"{title} (~{prob:.0%})\n"
            if desc:
                chunk += desc + "\n"
            if treat:
                chunk += treat
            step_parts.append(chunk.strip())

    steps_text = "\n\n".join(step_parts).strip()
    if not steps_text:
        steps_text = "No detailed description returned. Check your API credits and image quality."

    out: Dict[str, Any] = {
        "Diseas": diseas.replace("___", " ").replace("_", " "),
        "Steps & Suggestions": steps_text,
        "top_predictions": top_predictions[:3],
        "prediction_source": "plant.id",
        "is_healthy_probability": round(healthy_prob, 4),
    }
    return out
