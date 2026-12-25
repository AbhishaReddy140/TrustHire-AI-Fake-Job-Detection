# TrustHire – AI Fake Job & Internship Detection System

TrustHire is an AI-assisted web application designed to help users identify potential warning signs in job and internship postings.

It combines Machine Learning, rule-based detection, interactive analytics, and an AI-powered Career Safety Chatbot to support safer job searches.

**Note:** This is an educational prototype. Predictions are experimental and should not be treated as proof that a job is genuine or fraudulent.

## Project Features

- User login and authentication
- Interactive dashboard
- Job and internship analysis
- Rule-based suspicious activity detection
- TF-IDF text feature extraction
- Logistic Regression classification model
- Experimental risk score
- Analysis history with SQLite database
- Interactive Analytics Dashboard
- Warning pattern visualizations
- Monthly screening activity chart
- Experimental model score distribution
- AI Career Safety Chatbot
- React-based user interface
- FastAPI backend

## Analytics Dashboard

The Analytics Dashboard provides insights into previous job screening activity, including:

- Total screening checks
- Checks with warnings and without warnings
- Experimental model score bands
- Monthly screening activity
- Most frequently detected warning signals

Charts are implemented using Recharts.

## AI Career Safety Chatbot

TrustHire includes an AI-powered chatbot that helps users understand:

- How to identify fake job and internship offers
- Common recruitment scams
- Suspicious recruiter emails
- Advance payment and registration fee scams
- Safe job application practices

The chatbot uses **Ollama with the Qwen 2.5 (3B) model** locally.

It provides general career safety guidance and does not independently verify live job vacancies.

## Technology Stack

| Component | Technology |
|---|---|
| Frontend | React, Vite, JavaScript |
| Styling | CSS |
| Charts | Recharts |
| Backend | Python, FastAPI |
| Machine Learning | Scikit-learn |
| Text Processing | TF-IDF |
| Classification | Logistic Regression |
| Database | SQLite |
| AI Chatbot | Ollama, Qwen 2.5 (3B) |
| API Testing | Swagger UI |
| Version Control | Git, GitHub |

## Project Architecture

```text
AI_Fake_Job_Internship_Detection_System/
│
├── frontend/
│   ├── public/
│   └── src/
│       ├── App.jsx
│       ├── main.jsx
│       └── style.css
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
├── tests/
├── screenshots/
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

```bash
pip install -r requirements.txt
```

### 4. Prepare the Machine Learning model

The trained model is not included in the repository. Train it using the processed dataset:

```bash
python -m src.train --input .\data\processed\jobs.csv
```

The trained model will be saved in the `models/` directory.

### 5. Start the Ollama chatbot model

Install Ollama and download the model:

```bash
ollama pull qwen2.5:3b
```

Make sure the Ollama service is running.

### 6. Start the FastAPI backend

```bash
python -m uvicorn api:app --reload
```

Backend URL:

http://127.0.0.1:8000

API documentation:

http://127.0.0.1:8000/docs

### 7. Start the React frontend

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Frontend URL:

http://127.0.0.1:5173

## Important API Endpoints

| Endpoint | Method | Purpose |
|---|---|---|
| `/auth/register` | POST | Register a user |
| `/auth/login` | POST | User login |
| `/predict` | POST | Analyze a job posting |
| `/history/{username}` | GET | Retrieve analysis history |
| `/analytics/{username}` | GET | Retrieve screening analytics |
| `/chat` | POST | Interact with AI Career Safety Chatbot |
| `/feedback` | POST | Submit feedback |

## Machine Learning Workflow

1. Collect labelled job posting descriptions.
2. Preprocess the text.
3. Convert text into numerical features using TF-IDF.
4. Train a Logistic Regression classification model.
5. Estimate the probability associated with the fraud class.
6. Combine model output with rule-based warning signals.

### Dataset labels

- `0` – Non-fraud
- `1` – Fraud

## Testing and Validation

The application was manually tested for:

- User login and authentication
- Dashboard navigation
- Suspicious job posting analysis
- Genuine-looking job posting analysis
- Warning signal detection
- Machine Learning model availability
- Analysis history
- Analytics dashboard and charts
- AI chatbot responses
- Logout and login functionality

## Screenshots

The `screenshots/` folder contains application screenshots, including:

- Login page
- Dashboard
- Analyze Job form
- Analysis result
- Analysis history
- About Project

## Current Model Limitations

The demonstration dataset contains 340 labelled records, including only 11 fraudulent examples.

The current holdout evaluation produced:

| Metric | Result |
|---|---:|
| Accuracy | 97% |
| Fraud precision | 0% |
| Fraud recall | 0% |
| Fraud F1-score | 0% |
| Fraud-class average precision | 0.145 |

The high accuracy is misleading because the dataset is highly imbalanced. The model requires a larger, more representative dataset and further validation before its predictions can be considered reliable.

The model score bands shown in Analytics are experimental and uncalibrated.

## Safety Disclaimer

TrustHire is an experimental decision-support tool.

- A low risk score does not guarantee that a job is genuine.
- A high risk score does not prove that a job is fraudulent.
- Always verify employers through official websites and communication channels.
- Never pay upfront recruitment fees or share OTPs and banking credentials.
- Do not treat chatbot responses as independent verification of a job vacancy.

## Project Purpose

The goal of TrustHire is to demonstrate how Machine Learning, rule-based analysis, APIs, databases, data visualization, and local AI models can work together to support safer job and internship searches.

**Developed as an AI and Machine Learning project.**