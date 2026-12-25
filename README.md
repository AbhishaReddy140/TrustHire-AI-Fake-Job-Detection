# TrustHire – AI Fake Job & Internship Detection System

**TrustHire** is an AI-assisted web application designed to help users identify potential warning signs in job and internship postings.

It combines Machine Learning and rule-based detection to provide an initial risk assessment of job opportunities.

> This is an educational prototype. Its predictions are experimental and should not be treated as proof that a job is genuine or fraudulent.

## Project Features

- User login and authentication
- Interactive dashboard
- Job and internship analysis
- Rule-based suspicious activity detection
- TF-IDF text feature extraction
- Logistic Regression classification model
- Experimental risk score
- Analysis history
- SQLite database integration
- React-based user interface
- FastAPI backend

## Technology Stack

| Component | Technology |
|---|---|
| Frontend | React, Vite, JavaScript |
| Backend | Python, FastAPI |
| Machine Learning | Scikit-learn |
| Text Processing | TF-IDF |
| Classification | Logistic Regression |
| Database | SQLite |
| API Testing | Swagger UI |

## Project Architecture

```text
AI_Fake_Job_Internship_Detection_System/
│
├── frontend/
│   ├── public/
│   └── src/
│
├── src/
│   ├── database.py
│   ├── predict.py
│   ├── preprocess.py
│   ├── rules.py
│   └── train.py
│
├── data/
│   ├── raw/
│   └── processed/
│
├── models/
│   └── classifier.joblib
│
├── tests/
│
├── api.py
├── app.py
├── requirements.txt
├── README.md
└── PROJECT_CHECKLIST.md
```

## Installation and Setup

### 1. Clone the repository

```bash
git clone https://github.com/AbhishaReddy140/TrustHire-AI-Fake-Job-Detection.git
cd AI_Fake_Job_Internship_Detection_System
```

### 2. Create a Python virtual environment

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
```

### 3. Install backend dependencies

```powershell
pip install -r requirements.txt
```

### 4. Start the FastAPI backend

```powershell
python -m uvicorn api:app --reload
```

Backend URL:

http://127.0.0.1:8000

API documentation:

http://127.0.0.1:8000/docs

### 5. Start the React frontend

Open another terminal:

```powershell
cd frontend
npm install
npm run dev
```

Frontend URL:

http://127.0.0.1:5173

## Machine Learning Workflow

1. Collect labelled job posting descriptions.
2. Preprocess the text.
3. Convert text into numerical features using TF-IDF.
4. Train a Logistic Regression classification model.
5. Estimate the probability associated with the fraud class.
6. Combine the model output with rule-based warning signals.

### Train the model

The training dataset should contain:

- `description`
- `label`

Labels:

- `0` – Non-fraud
- `1` – Fraud

Run:

```powershell
python -m src.train --input .\data\processed\jobs.csv
```

The trained model is saved as:

`models/classifier.joblib`

## Testing and Validation

The application was manually tested for:

- User login and authentication
- Dashboard navigation
- Suspicious job posting analysis
- Genuine-looking job posting analysis
- Warning signal detection
- Machine Learning model availability
- Analysis history
- Logout and login functionality

## Current Model Limitations

The demonstration dataset contains 340 labelled records, including only 11 fraudulent examples.

The current holdout evaluation produced:

- Accuracy: 97%
- Fraud precision: 0%
- Fraud recall: 0%
- Fraud F1-score: 0%
- Fraud-class average precision: 0.145

The high accuracy is misleading because the dataset is highly imbalanced. The model requires a larger, more representative dataset and further validation before its predictions can be considered reliable.

## Safety Disclaimer

TrustHire is an experimental decision-support tool.

- A low risk score does not guarantee that a job is genuine.
- A high risk score does not prove that a job is fraudulent.
- Always verify employers through official websites and communication channels.
- Never pay upfront recruitment fees or share OTPs and banking credentials.

## Project Purpose

The goal of TrustHire is to demonstrate how Machine Learning, rule-based analysis, APIs, databases and modern web technologies can work together to support safer job and internship searches.

---

**Developed as an AI and Machine Learning project.**