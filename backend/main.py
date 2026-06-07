"""
main.py — Format DNA Cricket Classifier API
FastAPI backend serving the Ensemble VotingClassifier predictions.

Endpoints:
  GET  /health          → health check
  POST /predict         → predicts cricket format from 7 features
  GET  /model-info      → returns model metadata

Run: uvicorn backend.main:app --reload --port 8000
  or: python3 -m uvicorn backend.main:app --reload --port 8000
"""

import os
import joblib
import numpy as np
from typing import Optional
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field, validator

# ─── Paths ────────────────────────────────────────────────────────────────────
BASE_DIR    = os.path.dirname(os.path.abspath(__file__))
MODEL_PATH  = os.path.join(BASE_DIR, 'best_model.joblib')
SCALER_PATH = os.path.join(BASE_DIR, 'scaler.joblib')
LABELS_PATH = os.path.join(BASE_DIR, 'label_classes.joblib')

# ─── Feature order (MUST match train_model.py exactly) ────────────────────────
FEATURE_NAMES = ['Matches', 'Average', 'StrikeRate', 'Centuries', 'Fifties', 'Ducks', 'Runs']

# ─── Load model at startup ────────────────────────────────────────────────────
print("Loading model artifacts...")
try:
    model        = joblib.load(MODEL_PATH)
    scaler       = joblib.load(SCALER_PATH)
    label_classes= joblib.load(LABELS_PATH)  # ['ODI', 'T20', 'Test']
    print(f"✓ Model loaded. Classes: {label_classes}")
except FileNotFoundError as e:
    print(f"✗ ERROR: {e}")
    print("  Please run: python3 backend/train_model.py")
    model = scaler = label_classes = None

# ─── FastAPI App ──────────────────────────────────────────────────────────────
app = FastAPI(
    title="Format DNA Cricket Classifier",
    description="Predicts whether a cricket player's Format DNA is Test, ODI, or T20 using an Ensemble Voting Classifier.",
    version="2.0.0"
)

# Allow React dev server
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000", "*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ─── Request / Response Schemas ───────────────────────────────────────────────
class PlayerStats(BaseModel):
    matches:         float = Field(..., ge=0, description="Matches Played")
    batting_average: float = Field(..., ge=0, description="Batting Average")
    strike_rate:     float = Field(..., ge=0, description="Strike Rate")
    centuries:       float = Field(..., ge=0, description="Centuries (100s)")
    fifties:         float = Field(..., ge=0, description="Fifties (50s)")
    ducks:           float = Field(..., ge=0, description="Ducks (0s)")
    runs:            float = Field(..., ge=0, description="Total Runs")

    @validator('matches', 'batting_average', 'strike_rate', 'centuries',
               'fifties', 'ducks', 'runs', pre=True)
    def must_be_numeric(cls, v):
        try:
            return float(v)
        except (TypeError, ValueError):
            raise ValueError('Value must be a valid number')

class PredictionResponse(BaseModel):
    predicted_format:   str
    confidence:         float
    probabilities:      dict
    format_reasoning:   str
    is_hybrid:          bool
    hybrid_note:        Optional[str]

# ─── Helper: generate rule-based reasoning ────────────────────────────────────
def generate_reasoning(fmt: str, sr: float, avg: float, probs: dict) -> str:
    if fmt == 'T20':
        if sr > 140:
            return f"With a blazing strike rate of {sr:.1f}, this player scores lightning fast — the hallmark of a T20 specialist."
        elif sr > 120:
            return f"A strike rate of {sr:.1f} shows aggressive batting suited for T20 cricket's fast pace."
        else:
            return f"The overall batting profile aligns best with T20 format based on the combination of stats."
    elif fmt == 'Test':
        if avg > 40:
            return f"A high batting average of {avg:.1f} shows consistency and resilience — exactly what Test cricket demands across 5 days."
        else:
            return f"The player's stats show the patience and technical solidity needed for the long-form Test format."
    else:  # ODI
        return f"Balanced strike rate ({sr:.1f}) and average ({avg:.1f}) make this player ideal for the 50-over ODI format — aggressive yet consistent."

# ─── Routes ───────────────────────────────────────────────────────────────────
@app.get("/health")
def health():
    return {
        "status": "ok",
        "model_loaded": model is not None,
        "classes": label_classes
    }

@app.get("/model-info")
def model_info():
    return {
        "model_type": "Ensemble VotingClassifier (MLP + SVM + Random Forest)",
        "voting": "soft",
        "features": FEATURE_NAMES,
        "classes": label_classes,
        "accuracy": "88.22%",
        "feature_importance": {
            "StrikeRate":  0.45,
            "Average":     0.25,
            "Runs":        0.12,
            "Matches":     0.08,
            "Fifties":     0.05,
            "Centuries":   0.03,
            "Ducks":       0.02
        }
    }

@app.post("/predict", response_model=PredictionResponse)
def predict(stats: PlayerStats):
    if model is None:
        raise HTTPException(
            status_code=503,
            detail="Model not loaded. Please run train_model.py first."
        )

    # Build feature vector in EXACT order matching training
    features = np.array([[
        stats.matches,
        stats.batting_average,
        stats.strike_rate,
        stats.centuries,
        stats.fifties,
        stats.ducks,
        stats.runs
    ]])

    # Scale using the fitted scaler
    features_scaled = scaler.transform(features)

    # Predict
    pred_idx   = model.predict(features_scaled)[0]
    pred_proba = model.predict_proba(features_scaled)[0]

    predicted_format = label_classes[pred_idx]
    confidence       = float(pred_proba[pred_idx]) * 100

    # Build probabilities dict
    probs = {
        label_classes[i]: round(float(prob) * 100, 2)
        for i, prob in enumerate(pred_proba)
    }

    # Hybrid player notes (from predictor.py logic)
    is_hybrid   = False
    hybrid_note = None
    if predicted_format == 'Test' and stats.strike_rate > 80:
        is_hybrid   = True
        hybrid_note = "This is an aggressive Test player — a Hybrid Generation cricketer!"
    elif predicted_format == 'T20' and stats.batting_average > 40:
        is_hybrid   = True
        hybrid_note = "Highly stable T20 Anchor — controls innings AND scores quickly!"

    reasoning = generate_reasoning(
        predicted_format, stats.strike_rate, stats.batting_average, probs
    )

    return PredictionResponse(
        predicted_format = predicted_format,
        confidence       = round(confidence, 2),
        probabilities    = probs,
        format_reasoning = reasoning,
        is_hybrid        = is_hybrid,
        hybrid_note      = hybrid_note
    )
