from src.rules import detect_signals
from src.preprocess import normalize

def test_fee_warning():
    assert any(s["name"] == "Advance payment request" for s in detect_signals("Please pay a registration fee"))

def test_neutral_description():
    assert detect_signals("We are seeking an intern to assist the analytics team.") == []

def test_cleaning():
    assert normalize(" hello   world ") == "hello world"
