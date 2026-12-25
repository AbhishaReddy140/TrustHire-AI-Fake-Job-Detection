import argparse
from pathlib import Path
import joblib
import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.pipeline import Pipeline
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import classification_report, average_precision_score

ROOT = Path(__file__).resolve().parents[1]

def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--input", required=True)
    args = parser.parse_args()
    df = pd.read_csv(args.input)
    if not {"description", "label"}.issubset(df.columns):
        raise ValueError("CSV must have description and label columns")
    df = df.dropna(subset=["description", "label"]).drop_duplicates(subset=["description"])
    if not set(df.label.unique()).issubset({0, 1}) or df.label.nunique() != 2:
        raise ValueError("Labels must include both classes 0 and 1")
    if df.label.value_counts().min() < 5:
        raise ValueError("Need at least five independent examples of each class for this demonstration split")
    x_train, x_test, y_train, y_test = train_test_split(df.description.astype(str), df.label.astype(int), test_size=0.2, random_state=42, stratify=df.label)
    model = Pipeline([("tfidf", TfidfVectorizer(max_features=15000, ngram_range=(1, 2))), ("clf", LogisticRegression(max_iter=1000, class_weight="balanced"))])
    model.fit(x_train, y_train)
    pred = model.predict(x_test)
    scores = model.predict_proba(x_test)[:, list(model.classes_).index(1)]
    print(classification_report(y_test, pred, zero_division=0))
    print("Fraud class average precision:", round(average_precision_score(y_test, scores), 3))
    print("CAUTION: this simple holdout is not a production validation. Check leakage, temporal drift and internship performance.")
    out = ROOT / "models" / "classifier.joblib"
    out.parent.mkdir(exist_ok=True)
    joblib.dump(model, out)
    print("Saved:", out)

if __name__ == "__main__":
    main()
