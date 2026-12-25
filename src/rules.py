import re

RULES = [
    ("Advance payment request", r"\b(registration fee|processing fee|security deposit|pay (?:a |the )?fee|training fee)\b", "The description mentions a fee or deposit. Independently verify any payment request."),
    ("Sensitive credentials request", r"\b(otp|one.time password|bank password|card pin|cvv)\b", "The description refers to sensitive credentials. Never share these with recruiters."),
    ("Guaranteed selection", r"\b(guaranteed (?:job|selection|placement)|100% placement|instant offer)\b", "A guarantee or instant offer can be a warning sign."),
    ("Urgency pressure", r"\b(act now|limited slots|apply immediately|offer expires today)\b", "Urgency can pressure applicants to skip verification."),
]

def detect_signals(description: str, email: str = "", url: str = "") -> list[dict]:
    signals = []
    for name, pattern, reason in RULES:
        if re.search(pattern, description or "", flags=re.IGNORECASE):
            signals.append({"name": name, "reason": reason})
    if email and "@" in email and email.rsplit("@", 1)[-1].lower() in {"gmail.com", "yahoo.com", "outlook.com"}:
        signals.append({"name": "Personal email domain", "reason": "A personal email domain warrants independent recruiter verification; it is not proof of fraud."})
    if url and not re.match(r"^https?://", url.strip(), re.IGNORECASE):
        signals.append({"name": "Unclear application link", "reason": "The supplied URL does not start with http:// or https://; verify it independently."})
    return signals
