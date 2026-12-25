from pathlib import Path
import joblib

MODEL_PATH = Path(__file__).resolve().parents[1] / "models" / "classifier.joblib"

def predict_risk(text: str):
    if not MODEL_PATH.is_file():
        return None
    model = joblib.load(MODEL_PATH)  # Load only artifacts created by this project; pickle formats are unsafe from untrusted sources.
    probability = float(model.predict_proba([text])[0][list(model.classes_).index(1)])
    return {"probability": probability}
