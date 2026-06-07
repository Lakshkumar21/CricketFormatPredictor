"""
train_model.py — Format DNA Cricket Classifier
Replicates the exact pipeline from sproject.ipynb:
  1. Load model_ready.csv (pre-labeled player stats)
  2. Select 7 features in correct order
  3. LabelEncoder + StandardScaler
  4. Train Ensemble VotingClassifier (MLP + SVM + RF) with soft voting
  5. Save best_model.joblib and scaler.joblib

Run once: python3 backend/train_model.py
"""

import os
import sys
import numpy as np
import pandas as pd
import joblib

from sklearn.preprocessing import LabelEncoder, StandardScaler
from sklearn.model_selection import train_test_split
from sklearn.svm import SVC
from sklearn.ensemble import RandomForestClassifier, VotingClassifier
from sklearn.neural_network import MLPClassifier
from sklearn.metrics import accuracy_score, classification_report

# ─── Paths ────────────────────────────────────────────────────────────────────
BASE_DIR   = os.path.dirname(os.path.abspath(__file__))
DATA_PATH  = os.path.join(BASE_DIR, '..', 'ml final project', 'model_ready.csv')
MODEL_PATH = os.path.join(BASE_DIR, 'best_model.joblib')
SCALER_PATH= os.path.join(BASE_DIR, 'scaler.joblib')
LABELS_PATH= os.path.join(BASE_DIR, 'label_classes.joblib')

# ─── Feature columns (EXACT order from predictor.py / notebook Cell 7) ───────
FEATURES = ['Matches', 'Average', 'StrikeRate', 'Centuries', 'Fifties', 'Ducks', 'Runs']

def train():
    print("=" * 55)
    print(" FORMAT DNA — Model Training Script (Ensemble v2.0)")
    print("=" * 55)

    # 1. Load data
    print(f"\n[1/5] Loading data from: {DATA_PATH}")
    df = pd.read_csv(DATA_PATH)
    print(f"      Rows: {len(df)} | Columns: {df.columns.tolist()}")
    print(f"      Label distribution:\n{df['Label'].value_counts()}")

    # 2. Build feature matrix and labels
    print("\n[2/5] Preparing features and labels...")
    df = df.dropna(subset=FEATURES + ['Label'])
    X = df[FEATURES].values.astype(float)
    y = df['Label'].values

    # 3. Encode labels (LabelEncoder → alphabetical: ODI=0, T20=1, Test=2)
    le = LabelEncoder()
    y_encoded = le.fit_transform(y)
    print(f"      Classes (LabelEncoder order): {le.classes_.tolist()}")

    # 4. Scale features
    scaler = StandardScaler()
    X_scaled = scaler.fit_transform(X)

    # 5. Train/test split (stratified, random_state=0 matching notebook)
    X_train, X_test, y_train, y_test = train_test_split(
        X_scaled, y_encoded, test_size=0.2, random_state=0, stratify=y_encoded
    )
    print(f"      Train: {len(X_train)} | Test: {len(X_test)}")

    # 6. Define base estimators (matching notebook Cell 8 hyperparameters)
    mlp = MLPClassifier(hidden_layer_sizes=(64, 32), max_iter=1000, random_state=0)
    svm = SVC(kernel='rbf', probability=True, class_weight='balanced', random_state=0)
    rf  = RandomForestClassifier(n_estimators=100, random_state=0, class_weight='balanced')

    print("\n[3/5] Training Ensemble VotingClassifier (soft voting)...")
    ensemble = VotingClassifier(
        estimators=[('mlp', mlp), ('svm', svm), ('rf', rf)],
        voting='soft'
    )
    ensemble.fit(X_train, y_train)

    # 7. Evaluate
    print("\n[4/5] Evaluating on test set...")
    preds = ensemble.predict(X_test)
    acc = accuracy_score(y_test, preds)
    print(f"      Ensemble Accuracy: {acc:.4f} ({acc*100:.2f}%)")
    print("\n" + classification_report(y_test, preds, target_names=le.classes_))

    # 8. Save artifacts
    print("[5/5] Saving model artifacts...")
    joblib.dump(ensemble, MODEL_PATH)
    joblib.dump(scaler,   SCALER_PATH)
    joblib.dump(le.classes_.tolist(), LABELS_PATH)
    print(f"      ✓ best_model.joblib  → {MODEL_PATH}")
    print(f"      ✓ scaler.joblib      → {SCALER_PATH}")
    print(f"      ✓ label_classes.joblib → {LABELS_PATH}")
    print("\n✅ Training complete! Model is ready for the API.")

if __name__ == '__main__':
    train()
