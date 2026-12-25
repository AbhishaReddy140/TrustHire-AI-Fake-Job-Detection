
import React, { useState } from 'react';
import {
  ShieldCheck,
  LayoutDashboard,
  Search,
  History,
  Info,
  LogOut,
  Briefcase,
  AlertTriangle,
  ArrowUpRight,
  LockKeyhole
} from 'lucide-react';

const API = 'http://127.0.0.1:8000';

// MOURITECH LOGO
const Logo = ({ width = 220 }) => (
  <img
    src="/mouritech%20logo.webp"
    alt="Mouritech Logo"
    style={{
      width: width,
      height: '140px',
      maxHeight: 'none',
      objectFit: 'contain',
      display: 'block'
    }}
  />
);

export default function App() {
  const [user, setUser] = useState(
    localStorage.getItem('trusthire_user') || ''
  );

  const [page, setPage] = useState('Dashboard');
  const [mode, setMode] = useState('login');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);
  const [history, setHistory] = useState([]);

  const [form, setForm] = useState({
    title: '',
    company: '',
    email: '',
    url: '',
    description: ''
  });

  // LOGIN AND REGISTRATION
  const auth = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');

    try {
      const r = await fetch(`${API}/auth/${mode}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ username, password })
      });

      const d = await r.json();

      if (!r.ok) {
        throw Error(d.detail || 'Request failed');
      }

      localStorage.setItem('trusthire_user', d.username);
      setUser(d.username);

    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  };

  // JOB ANALYSIS
  const analyze = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    setResult(null);

    try {
      const r = await fetch(`${API}/predict`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          ...form,
          username: user
        })
      });

      const d = await r.json();

      if (!r.ok) {
        throw Error(d.detail || 'Analysis failed');
      }

      setResult(d);

    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  };

  // LOAD ANALYSIS HISTORY
  const loadHistory = async () => {
    try {
      const r = await fetch(
        `${API}/history/${encodeURIComponent(user)}`
      );

      const d = await r.json();
      setHistory(d.items || []);

    } catch {
      setError(
        'Cannot connect to API. Start FastAPI on port 8000.'
      );
    }
  };

  // LOGOUT
  const logout = () => {
    localStorage.removeItem('trusthire_user');
    setUser('');
    setPage('Dashboard');
    setResult(null);
  };

  // LOGIN PAGE
  if (!user) {
    return (
      <main className="auth-wrap">
        <section className="auth-card">

          {/* LARGE MOURITECH LOGO */}
          <div
            style={{
              width: '100%',
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              background: 'transparent',
              marginBottom: '10px',
              padding: 0
            }}
          >
            <Logo width={220} />
          </div>

          {/* PROJECT BRANDING */}
          <p
            style={{
              textAlign: 'center',
              fontWeight: 700,
              letterSpacing: '2px',
              fontSize: '12px',
              marginTop: '0px'
            }}
          >
            TRUSTHIRE · CAREER SAFETY
          </p>

          <h1>
            {mode === 'login'
              ? 'Welcome back'
              : 'Create your account'}
          </h1>

          <p className="muted">
            Screen opportunities. Spot warning signs.
            Apply with confidence.
          </p>

          <form onSubmit={auth}>
            <label>Username</label>

            <input
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              minLength="3"
              required
            />

            <label>Password</label>

            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              minLength="8"
              required
            />

            <button
              className="primary full"
              disabled={busy}
            >
              {busy
                ? 'Please wait…'
                : mode === 'login'
                  ? 'Sign in'
                  : 'Create account'}
            </button>
          </form>

          {error && (
            <p className="error">{error}</p>
          )}

          <p className="switch">
            {mode === 'login'
              ? 'New here?'
              : 'Already registered?'}{' '}

            <button
              onClick={() => {
                setMode(
                  mode === 'login' ? 'register' : 'login'
                );
                setError('');
              }}
            >
              {mode === 'login'
                ? 'Create an account'
                : 'Sign in'}
            </button>
          </p>

          <small>
            Prototype only · Never enter OTPs or banking credentials.
          </small>

        </section>
      </main>
    );
  }

  const nav = [
    ['Dashboard', LayoutDashboard],
    ['Analyze Job', Search],
    ['Analysis History', History],
    ['About Project', Info]
  ];

  return (
    <div className="shell">

      {/* SIDEBAR */}
      <aside className="sidebar">

        <div className="logo">
          <Logo width={100} />

          <div>
            <b>TrustHire</b>
            <small>CAREER SAFETY</small>
          </div>
        </div>

        <div className="nav-label">
          WORKSPACE
        </div>

        {nav.map(([n, I]) => (
          <button
            key={n}
            className={'nav ' + (page === n ? 'active' : '')}
            onClick={() => {
              setPage(n);
              setError('');

              if (n === 'Analysis History') {
                loadHistory();
              }
            }}
          >
            <I size={18} />
            {n}
          </button>
        ))}

        <div className="side-bottom">

          <div className="secure">
            <LockKeyhole size={17} />

            <span>
              <b>Private workspace</b>
              <small>Your checks stay local</small>
            </span>
          </div>

          <button
            className="nav"
            onClick={logout}
          >
            <LogOut size={18} />
            Sign out
          </button>

        </div>
      </aside>

      {/* MAIN CONTENT */}
      <main className="main">

        <header className="topbar">
          <div>
            <span className="crumb">WORKSPACE</span>
            <h2>{page}</h2>
          </div>

          <div className="user-chip">
            <span className="avatar">
              {user.slice(0, 1).toUpperCase()}
            </span>
            <span>{user}</span>
          </div>
        </header>

        {error && (
          <div className="alert error">{error}</div>
        )}

        {/* DASHBOARD */}
        {page === 'Dashboard' && (
          <>
            <section className="hero">
              <div>
                <p className="eyebrow light">
                  SMARTER JOB SEARCH STARTS HERE
                </p>

                <h1>
                  Make every opportunity
                  <br />
                  a safer opportunity.
                </h1>

                <p>
                  Evaluate job postings for common recruitment
                  red flags before you apply.
                </p>

                <button
                  className="hero-btn"
                  onClick={() => {
                    setPage('Analyze Job');
                    setResult(null);
                  }}
                >
                  Analyze a job posting
                  <ArrowUpRight size={17} />
                </button>
              </div>

              <div className="hero-art">
                <div className="orbit orbit1"></div>
                <div className="orbit orbit2"></div>

                <div className="shield-big">
                  <ShieldCheck size={66} />
                </div>

                <span className="float-tag">
                  VERIFICATION FIRST
                </span>
              </div>
            </section>

            <div className="section-head">
              <div>
                <p className="eyebrow">YOUR WORKSPACE</p>
                <h3>Tools to help you stay informed</h3>
              </div>
            </div>

            <div className="feature-grid">

              <button
                className="feature"
                onClick={() => setPage('Analyze Job')}
              >
                <span className="feature-icon blue">
                  <Search />
                </span>

                <h3>Job Analysis</h3>

                <p>
                  Review a role, recruiter contact and job
                  description for warning signals.
                </p>

                <b>
                  Start analysis <ArrowUpRight size={15} />
                </b>
              </button>

              <button
                className="feature"
                onClick={() => {
                  setPage('Analysis History');
                  loadHistory();
                }}
              >
                <span className="feature-icon violet">
                  <History />
                </span>

                <h3>Analysis History</h3>

                <p>
                  Revisit previous job screening results
                  saved to your account.
                </p>

                <b>
                  View history <ArrowUpRight size={15} />
                </b>
              </button>

              <div className="feature">
                <span className="feature-icon green">
                  <ShieldCheck />
                </span>

                <h3>Safety guidance</h3>

                <p>
                  Learn practical steps to verify employers
                  and protect personal information.
                </p>

                <b>Verify before applying</b>
              </div>

            </div>

            <div className="notice">
              <AlertTriangle size={18} />

              <span>
                <b>Important:</b> This is an experimental
                screening prototype. Warnings and model scores
                are not proof that a job is fraudulent.
              </span>
            </div>
          </>
        )}

        {/* ANALYZE JOB */}
        {page === 'Analyze Job' && (
          <>
            <div className="page-intro">
              <p className="eyebrow">
                SCREEN A NEW OPPORTUNITY
              </p>

              <h1>Analyze a job posting</h1>

              <p>
                Enter the available details below.
                Required description length: 30–20,000 characters.
              </p>
            </div>

            <div className="form-card">
              <form onSubmit={analyze}>

                <div className="form-grid">

                  <div>
                    <label>Job / internship title</label>

                    <input
                      value={form.title}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          title: e.target.value
                        })
                      }
                      placeholder="e.g. Data Analyst Intern"
                    />
                  </div>

                  <div>
                    <label>Company name</label>

                    <input
                      value={form.company}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          company: e.target.value
                        })
                      }
                      placeholder="Company or organization"
                    />
                  </div>

                  <div>
                    <label>
                      Recruiter email <em>Optional</em>
                    </label>

                    <input
                      type="email"
                      value={form.email}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          email: e.target.value
                        })
                      }
                      placeholder="recruiter@company.com"
                    />
                  </div>

                  <div>
                    <label>
                      Application URL <em>Optional</em>
                    </label>

                    <input
                      value={form.url}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          url: e.target.value
                        })
                      }
                      placeholder="https://company.com/careers"
                    />
                  </div>

                </div>

                <label>Job description</label>

                <textarea
                  rows="8"
                  value={form.description}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      description: e.target.value
                    })
                  }
                  placeholder="Paste the complete job description here…"
                  required
                  minLength="30"
                  maxLength="20000"
                />

                <div className="form-foot">
                  <small>
                    {form.description.length.toLocaleString()}
                    {' / 20,000 characters'}
                  </small>

                  <button
                    className="primary"
                    disabled={
                      busy || form.description.trim().length < 30
                    }
                  >
                    {busy ? 'Analyzing…' : 'Analyze posting'}
                    <ArrowUpRight size={16} />
                  </button>
                </div>

              </form>
            </div>

            {result && (
              <section className="result-card">

                <div className="result-title">
                  <div>
                    <p className="eyebrow">
                      SCREENING RESULT
                    </p>

                    <h2>
                      {result.title || 'Job posting assessment'}
                    </h2>

                    <p className="muted">
                      {result.company}
                    </p>
                  </div>

                  <span className="result-badge">
                    <ShieldCheck size={17} />
                    Review completed
                  </span>
                </div>

                <div className="score-row">

                  <div className="score">
                    <strong>
                      {result.probability == null
                        ? 'N/A'
                        : `${Math.round(result.probability * 100)}%`}
                    </strong>

                    <small>Experimental model risk score</small>
                  </div>

                  <div className="score">
                    <strong>{result.warning_count}</strong>
                    <small>Warning signals detected</small>
                  </div>

                  <div className="score">
                    <strong>
                      {result.model_available
                        ? 'Available'
                        : 'Unavailable'}
                    </strong>

                    <small>ML model status</small>
                  </div>

                </div>

                <h3>Warning signals</h3>

                {result.signals.length ? (
                  result.signals.map((s, i) => (
                    <div className="signal" key={i}>
                      <AlertTriangle size={18} />

                      <div>
                        <b>{s.name}</b>
                        <p>{s.reason}</p>
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="muted">
                    No predefined warning phrases detected.
                    This does not establish legitimacy.
                  </p>
                )}

                <h3>Verify before applying</h3>

                <ul>
                  {result.advice.map((a, i) => (
                    <li key={i}>{a}</li>
                  ))}
                </ul>

                <p className="disclaimer">
                  {result.disclaimer}
                </p>

                <button
                  className="secondary"
                  onClick={() => {
                    setResult(null);
                    setForm({
                      title: '',
                      company: '',
                      email: '',
                      url: '',
                      description: ''
                    });
                  }}
                >
                  Analyze another posting
                </button>

              </section>
            )}
          </>
        )}

        {/* ANALYSIS HISTORY */}
        {page === 'Analysis History' && (
          <>
            <div className="page-intro">
              <p className="eyebrow">
                YOUR PREVIOUS CHECKS
              </p>

              <h1>Analysis history</h1>

              <p>
                Screening records associated with your
                signed-in username.
              </p>
            </div>

            {history.length === 0 ? (
              <div className="empty">
                <History size={36} />

                <h3>No analyses yet</h3>

                <p>
                  Your completed job checks will appear here.
                </p>

                <button
                  className="primary"
                  onClick={() => setPage('Analyze Job')}
                >
                  Analyze a job
                </button>
              </div>
            ) : (
              <div className="history-list">
                {history.map((h) => (
                  <article
                    className="history-item"
                    key={h.id}
                  >
                    <div className="history-icon">
                      <Briefcase />
                    </div>

                    <div className="history-content">
                      <b>
                        {h.job_title || 'Untitled role'}
                      </b>

                      <p>
                        {h.company || 'Company not provided'}
                        {' · '}
                        {new Date(h.created_at).toLocaleString()}
                      </p>

                      <small>
                        {h.warning_count} warning signal(s)
                      </small>
                    </div>

                    <strong>
                      {h.probability == null
                        ? 'N/A'
                        : `${Math.round(h.probability * 100)}%`}
                    </strong>
                  </article>
                ))}
              </div>
            )}
          </>
        )}

        {/* ABOUT PROJECT */}
        {page === 'About Project' && (
          <>
            <div className="page-intro">
              <p className="eyebrow">ABOUT TRUSTHIRE</p>

              <h1>
                Technology with a safety-first mindset.
              </h1>

              <p>
                A learning prototype that combines rule-based
                checks with an experimental machine-learning classifier.
              </p>
            </div>

            <div className="about-grid">

              <div className="about-card">
                <h3>Frontend</h3>
                <p>React · Vite · JavaScript · CSS</p>
              </div>

              <div className="about-card">
                <h3>Backend</h3>
                <p>Python · FastAPI · REST API</p>
              </div>

              <div className="about-card">
                <h3>Machine learning</h3>
                <p>TF-IDF · Logistic Regression · scikit-learn</p>
              </div>

              <div className="about-card">
                <h3>Storage</h3>
                <p>SQLite · Local analysis history and feedback</p>
              </div>

            </div>

            <div className="notice">
              <AlertTriangle size={18} />

              <span>
                The training dataset is small and imbalanced.
                Model output is experimental, not calibrated,
                and must not be used as a sole hiring or application decision.
              </span>
            </div>

            <p className="api-link">
              API documentation:{' '}

              <a
                href="http://127.0.0.1:8000/docs"
                target="_blank"
                rel="noreferrer"
              >
                http://127.0.0.1:8000/docs
              </a>
            </p>
          </>
        )}

        <footer>
          © 2026 TrustHire · AI Fake Job & Internship Detection System

          <span>
            Built for awareness, not as proof of fraud.
          </span>
        </footer>

      </main>
    </div>
  );
}
