
import React, { useState, useEffect, useRef } from 'react';
import {
  ShieldCheck, LayoutDashboard, Search, History, Info, LogOut,
  Briefcase, AlertTriangle, ArrowUpRight, LockKeyhole,
  BarChart3, MessageCircle, Send, Bot, X, RefreshCw
} from 'lucide-react';

import {
  ResponsiveContainer, PieChart, Pie, Cell, Tooltip,
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
  LineChart, Line, Legend
} from 'recharts';

const API = 'http://127.0.0.1:8000';
const COLORS = ['#5976e8', '#36b58a', '#9b75df', '#efa94b'];

const Logo = ({ width = 220 }) => (
  <img
    src="/mouritech%20logo.webp"
    alt="Mouritech Logo"
    style={{
      width,
      height: '140px',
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
  const [analytics, setAnalytics] = useState(null);
  const [analyticsLoading, setAnalyticsLoading] = useState(false);

  const [chatOpen, setChatOpen] = useState(false);
  const [chatInput, setChatInput] = useState('');
  const [chatBusy, setChatBusy] = useState(false);
  const [chatMessages, setChatMessages] = useState([
    {
      role: 'assistant',
      text: 'Hello! I am your TrustHire Career Safety Assistant. Ask me about fake job offers, internship scams, suspicious recruiter emails or safe job applications.'
    }
  ]);

  const chatEndRef = useRef(null);

  const [form, setForm] = useState({
    title: '',
    company: '',
    email: '',
    url: '',
    description: ''
  });

  useEffect(() => {
    if (user && page === 'Dashboard') {
      loadAnalytics();
    }
  }, [user, page]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages, chatOpen]);

  // LOGIN AND REGISTRATION
  const auth = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');

    try {
      const r = await fetch(`${API}/auth/${mode}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password })
      });

      const d = await r.json();

      if (!r.ok) throw Error(d.detail || 'Request failed');

      localStorage.setItem('trusthire_user', d.username);
      setUser(d.username);
      setPage('Dashboard');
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
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, username: user })
      });

      const d = await r.json();

      if (!r.ok) throw Error(d.detail || 'Analysis failed');

      setResult(d);
      loadAnalytics();
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  };

  // LOAD HISTORY
  const loadHistory = async () => {
    try {
      const r = await fetch(
        `${API}/history/${encodeURIComponent(user)}`
      );

      const d = await r.json();
      if (!r.ok) throw Error('Could not load history');

      setHistory(d.items || []);
    } catch {
      setError('Cannot connect to API. Start FastAPI on port 8000.');
    }
  };

  // LOAD ANALYTICS
  const loadAnalytics = async () => {
    setAnalyticsLoading(true);

    try {
      const r = await fetch(
        `${API}/analytics/${encodeURIComponent(user)}`
      );

      const d = await r.json();

      if (!r.ok) throw Error(d.detail || 'Analytics unavailable');

      setAnalytics(d);
    } catch (e) {
      setError('Could not load analytics: ' + e.message);
    } finally {
      setAnalyticsLoading(false);
    }
  };

  // AI CHATBOT
  const sendMessage = async (e) => {
    e?.preventDefault();

    const message = chatInput.trim();
    if (!message || chatBusy) return;

    setChatMessages(prev => [...prev, {
      role: 'user',
      text: message
    }]);

    setChatInput('');
    setChatBusy(true);

    try {
      const r = await fetch(`${API}/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message })
      });

      const d = await r.json();

      if (!r.ok) throw Error(d.detail || 'Chat request failed');

      setChatMessages(prev => [...prev, {
        role: 'assistant',
        text: d.reply
      }]);
    } catch (e) {
      setChatMessages(prev => [...prev, {
        role: 'assistant',
        text: 'Sorry, I could not connect to the AI assistant. Please check that FastAPI and Ollama are running. Error: ' + e.message
      }]);
    } finally {
      setChatBusy(false);
    }
  };

  // LOGOUT
  const logout = () => {
    localStorage.removeItem('trusthire_user');
    setUser('');
    setPage('Dashboard');
    setResult(null);
    setAnalytics(null);
  };

  // LOGIN PAGE
  if (!user) {
    return (
      <main className="auth-wrap">
        <section className="auth-card">
          <div style={{
            width: '100%',
            display: 'flex',
            justifyContent: 'center',
            marginBottom: '10px'
          }}>
            <Logo width={220} />
          </div>

          <p style={{
            textAlign: 'center',
            fontWeight: 700,
            letterSpacing: '2px',
            fontSize: '12px'
          }}>
            TRUSTHIRE · CAREER SAFETY
          </p>

          <h1>
            {mode === 'login' ? 'Welcome back' : 'Create your account'}
          </h1>

          <p className="muted">
            Screen opportunities. Spot warning signs. Apply with confidence.
          </p>

          <form onSubmit={auth}>
            <label>Username</label>
            <input
              value={username}
              onChange={e => setUsername(e.target.value)}
              minLength="3"
              required
            />

            <label>Password</label>
            <input
              type="password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              minLength="8"
              required
            />

            <button className="primary full" disabled={busy}>
              {busy ? 'Please wait...' :
                mode === 'login' ? 'Sign in' : 'Create account'}
            </button>
          </form>

          {error && <p className="error">{error}</p>}

          <p className="switch">
            {mode === 'login' ? 'New here?' : 'Already registered?'}
            {' '}
            <button onClick={() => {
              setMode(mode === 'login' ? 'register' : 'login');
              setError('');
            }}>
              {mode === 'login' ? 'Create an account' : 'Sign in'}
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
    ['Analytics', BarChart3],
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

        <div className="nav-label">WORKSPACE</div>

        {nav.map(([n, I]) => (
          <button
            key={n}
            className={'nav ' + (page === n ? 'active' : '')}
            onClick={() => {
              setPage(n);
              setError('');

              if (n === 'Analysis History') loadHistory();
              if (n === 'Analytics') loadAnalytics();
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

          <button className="nav" onClick={logout}>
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

        {error && <div className="alert error">{error}</div>}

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
                  Evaluate job postings for common recruitment red flags
                  before you apply.
                </p>
                <button className="hero-btn" onClick={() => {
                  setPage('Analyze Job');
                  setResult(null);
                }}>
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
                <span className="float-tag">VERIFICATION FIRST</span>
              </div>
            </section>

            <div className="section-head">
              <div>
                <p className="eyebrow">YOUR WORKSPACE</p>
                <h3>Tools to help you stay informed</h3>
              </div>
            </div>

            <div className="feature-grid">
              <button className="feature" onClick={() => setPage('Analyze Job')}>
                <span className="feature-icon blue"><Search /></span>
                <h3>Job Analysis</h3>
                <p>Review a role, recruiter contact and job description for warning signals.</p>
                <b>Start analysis <ArrowUpRight size={15} /></b>
              </button>

              <button className="feature" onClick={() => {
                setPage('Analysis History');
                loadHistory();
              }}>
                <span className="feature-icon violet"><History /></span>
                <h3>Analysis History</h3>
                <p>Revisit previous job screening results saved to your account.</p>
                <b>View history <ArrowUpRight size={15} /></b>
              </button>

              <button className="feature" onClick={() => {
                setChatOpen(true);
              }}>
                <span className="feature-icon green"><Bot /></span>
                <h3>AI Career Assistant</h3>
                <p>Ask questions about recruitment scams and safe job applications.</p>
                <b>Chat with AI <ArrowUpRight size={15} /></b>
              </button>
            </div>

            <div className="section-head">
              <div>
                <p className="eyebrow">YOUR ACTIVITY</p>
                <h3>Analytics overview</h3>
              </div>
              <button className="secondary" onClick={loadAnalytics}>
                <RefreshCw size={14} /> Refresh
              </button>
            </div>

            <AnalyticsView
              data={analytics}
              loading={analyticsLoading}
            />

            <div className="notice">
              <AlertTriangle size={18} />
              <span>
                <b>Important:</b> This is an experimental screening prototype.
                Warnings and model scores are not proof that a job is fraudulent.
              </span>
            </div>
          </>
        )}

        {/* ANALYTICS PAGE */}
        {page === 'Analytics' && (
          <>
            <div className="page-intro">
              <p className="eyebrow">DATA INSIGHTS</p>
              <h1>Screening analytics</h1>
              <p>
                Explore your previous job checks and detected warning patterns.
              </p>
            </div>

            <div className="analytics-toolbar">
              <span>Analytics for {user}</span>
              <button className="secondary" onClick={loadAnalytics}>
                <RefreshCw size={14} /> Refresh data
              </button>
            </div>

            <AnalyticsView
              data={analytics}
              loading={analyticsLoading}
            />

            <p className="disclaimer">
              Model score bands are experimental and uncalibrated.
              They should not be treated as verified fraud probabilities.
            </p>
          </>
        )}

        {/* ANALYZE JOB */}
        {page === 'Analyze Job' && (
          <>
            <div className="page-intro">
              <p className="eyebrow">SCREEN A NEW OPPORTUNITY</p>
              <h1>Analyze a job posting</h1>
              <p>
                Enter the available details below. Required description
                length: 30–20,000 characters.
              </p>
            </div>

            <div className="form-card">
              <form onSubmit={analyze}>
                <div className="form-grid">
                  <div>
                    <label>Job / internship title</label>
                    <input
                      value={form.title}
                      onChange={e => setForm({...form, title: e.target.value})}
                      placeholder="e.g. Data Analyst Intern"
                    />
                  </div>

                  <div>
                    <label>Company name</label>
                    <input
                      value={form.company}
                      onChange={e => setForm({...form, company: e.target.value})}
                      placeholder="Company or organization"
                    />
                  </div>

                  <div>
                    <label>Recruiter email <em>Optional</em></label>
                    <input
                      type="email"
                      value={form.email}
                      onChange={e => setForm({...form, email: e.target.value})}
                      placeholder="recruiter@company.com"
                    />
                  </div>

                  <div>
                    <label>Application URL <em>Optional</em></label>
                    <input
                      value={form.url}
                      onChange={e => setForm({...form, url: e.target.value})}
                      placeholder="https://company.com/careers"
                    />
                  </div>
                </div>

                <label>Job description</label>
                <textarea
                  rows="8"
                  value={form.description}
                  onChange={e => setForm({...form, description: e.target.value})}
                  placeholder="Paste the complete job description here..."
                  required
                  minLength="30"
                  maxLength="20000"
                />

                <div className="form-foot">
                  <small>
                    {form.description.length.toLocaleString()} / 20,000 characters
                  </small>
                  <button
                    className="primary"
                    disabled={busy || form.description.trim().length < 30}
                  >
                    {busy ? 'Analyzing...' : 'Analyze posting'}
                    <ArrowUpRight size={16} />
                  </button>
                </div>
              </form>
            </div>

            {result && (
              <section className="result-card">
                <div className="result-title">
                  <div>
                    <p className="eyebrow">SCREENING RESULT</p>
                    <h2>{result.title || 'Job posting assessment'}</h2>
                    <p className="muted">{result.company}</p>
                  </div>
                  <span className="result-badge">
                    <ShieldCheck size={17} /> Review completed
                  </span>
                </div>

                <div className="score-row">
                  <div className="score">
                    <strong>
                      {result.probability == null ? 'N/A' :
                        `${Math.round(result.probability * 100)}%`}
                    </strong>
                    <small>Experimental model risk score</small>
                  </div>

                  <div className="score">
                    <strong>{result.warning_count}</strong>
                    <small>Warning signals detected</small>
                  </div>

                  <div className="score">
                    <strong>{result.model_available ? 'Available' : 'Unavailable'}</strong>
                    <small>ML model status</small>
                  </div>
                </div>

                <h3>Warning signals</h3>

                {result.signals?.length ? result.signals.map((s, i) => (
                  <div className="signal" key={i}>
                    <AlertTriangle size={18} />
                    <div>
                      <b>{s.name}</b>
                      <p>{s.reason}</p>
                    </div>
                  </div>
                )) : (
                  <p className="muted">
                    No predefined warning phrases detected.
                    This does not establish legitimacy.
                  </p>
                )}

                <h3>Verify before applying</h3>
                <ul>
                  {result.advice?.map((a, i) => <li key={i}>{a}</li>)}
                </ul>

                <p className="disclaimer">{result.disclaimer}</p>

                <button className="secondary" onClick={() => {
                  setResult(null);
                  setForm({
                    title: '', company: '', email: '',
                    url: '', description: ''
                  });
                }}>
                  Analyze another posting
                </button>
              </section>
            )}
          </>
        )}

        {/* HISTORY */}
        {page === 'Analysis History' && (
          <>
            <div className="page-intro">
              <p className="eyebrow">YOUR PREVIOUS CHECKS</p>
              <h1>Analysis history</h1>
              <p>Screening records associated with your signed-in username.</p>
            </div>

            {history.length === 0 ? (
              <div className="empty">
                <History size={36} />
                <h3>No analyses yet</h3>
                <p>Your completed job checks will appear here.</p>
                <button className="primary" onClick={() => setPage('Analyze Job')}>
                  Analyze a job
                </button>
              </div>
            ) : (
              <div className="history-list">
                {history.map(h => (
                  <article className="history-item" key={h.id}>
                    <div className="history-icon"><Briefcase /></div>
                    <div className="history-content">
                      <b>{h.job_title || 'Untitled role'}</b>
                      <p>
                        {h.company || 'Company not provided'} ·
                        {' '}{new Date(h.created_at).toLocaleString()}
                      </p>
                      <small>{h.warning_count} warning signal(s)</small>
                    </div>
                    <strong>
                      {h.probability == null ? 'N/A' :
                        `${Math.round(h.probability * 100)}%`}
                    </strong>
                  </article>
                ))}
              </div>
            )}
          </>
        )}

        {/* ABOUT */}
        {page === 'About Project' && (
          <>
            <div className="page-intro">
              <p className="eyebrow">ABOUT TRUSTHIRE</p>
              <h1>Technology with a safety-first mindset.</h1>
              <p>
                A learning prototype that combines rule-based checks
                with an experimental machine-learning classifier.
              </p>
            </div>

            <div className="about-grid">
              <div className="about-card">
                <h3>Frontend</h3>
                <p>React · Vite · JavaScript · CSS · Recharts</p>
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
              <div className="about-card">
                <h3>AI Assistant</h3>
                <p>Ollama · Qwen 2.5 · Career safety chatbot</p>
              </div>
              <div className="about-card">
                <h3>Analytics</h3>
                <p>Recharts · User screening activity and insights</p>
              </div>
            </div>

            <div className="notice">
              <AlertTriangle size={18} />
              <span>
                The training dataset is small and imbalanced.
                Model output is experimental, not calibrated, and must not
                be used as a sole hiring or application decision.
              </span>
            </div>

            <p className="api-link">
              API documentation:{' '}
              <a href="http://127.0.0.1:8000/docs" target="_blank" rel="noreferrer">
                http://127.0.0.1:8000/docs
              </a>
            </p>
          </>
        )}

        <footer>
          © 2026 TrustHire · AI Fake Job & Internship Detection System
          <span>Built for awareness, not as proof of fraud.</span>
        </footer>
      </main>

      {/* CHATBOT FLOATING BUTTON */}
      <button
        className="chat-float"
        onClick={() => setChatOpen(!chatOpen)}
        aria-label="Open AI Career Safety Assistant"
      >
        {chatOpen ? <X size={24} /> : <MessageCircle size={24} />}
      </button>

      {/* CHATBOT WINDOW */}
      {chatOpen && (
        <section className="chat-window">
          <div className="chat-header">
            <div className="chat-heading-icon"><Bot size={22} /></div>
            <div>
              <b>Career Safety Assistant</b>
              <small>Powered by TrustHire AI</small>
            </div>
            <button onClick={() => setChatOpen(false)} aria-label="Close chatbot">
              <X size={20} />
            </button>
          </div>

          <div className="chat-messages">
            {chatMessages.map((m, i) => (
              <div className={'chat-message ' + m.role} key={i}>
                {m.role === 'assistant' && <Bot size={16} />}
                <div className="chat-bubble">{m.text}</div>
              </div>
            ))}

            {chatBusy && (
              <div className="chat-typing">
                <span></span><span></span><span></span>
                AI is thinking...
              </div>
            )}
            <div ref={chatEndRef} />
          </div>

          <form className="chat-input-area" onSubmit={sendMessage}>
            <input
              value={chatInput}
              onChange={e => setChatInput(e.target.value)}
              placeholder="Ask about job safety..."
              maxLength="2000"
              disabled={chatBusy}
            />
            <button type="submit" disabled={!chatInput.trim() || chatBusy}>
              <Send size={18} />
            </button>
          </form>

          <p className="chat-disclaimer">
            AI guidance can be imperfect. Verify employers independently.
          </p>
        </section>
      )}
    </div>
  );
}

// ANALYTICS COMPONENT
function AnalyticsView({ data, loading }) {
  if (loading) {
    return <div className="empty">Loading your analytics...</div>;
  }

  if (!data) {
    return (
      <div className="empty">
        <BarChart3 size={36} />
        <h3>Analytics not available</h3>
        <p>Refresh to try loading your screening data.</p>
      </div>
    );
  }

  const activity = [
    { name: 'With warnings', value: data.with_warnings || 0 },
    { name: 'Without warnings', value: data.without_warnings || 0 }
  ];

  const scores = data.score_distribution || [];
  const monthly = data.monthly || [];
  const signals = data.top_signals || [];

  return (
    <>
      <div className="analytics-kpis">
        <div className="kpi-card">
          <span className="kpi-icon blue"><Search /></span>
          <small>Total checks</small>
          <strong>{data.total_checks || 0}</strong>
        </div>

        <div className="kpi-card">
          <span className="kpi-icon orange"><AlertTriangle /></span>
          <small>Checks with warnings</small>
          <strong>{data.with_warnings || 0}</strong>
        </div>

        <div className="kpi-card">
          <span className="kpi-icon green"><ShieldCheck /></span>
          <small>Checks without warnings</small>
          <strong>{data.without_warnings || 0}</strong>
        </div>
      </div>

      <div className="chart-grid">
        <div className="chart-card">
          <h3>Warning check overview</h3>
          <p>Checks with and without detected warnings</p>

          {data.total_checks === 0 ? (
            <div className="chart-empty">Complete a job analysis to see this chart.</div>
          ) : (
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie
                  data={activity}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  outerRadius={85}
                  innerRadius={48}
                  paddingAngle={4}
                  label
                >
                  {activity.map((entry, i) => (
                    <Cell key={i} fill={COLORS[i]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>

        <div className="chart-card">
          <h3>Experimental model score bands</h3>
          <p>Distribution of recorded model scores</p>

          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={scores}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="name" tick={{ fontSize: 10 }} />
              <YAxis allowDecimals={false} />
              <Tooltip />
              <Bar dataKey="count" fill="#7185e9" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="chart-card">
          <h3>Monthly screening activity</h3>
          <p>Number of checks recorded each month</p>

          <ResponsiveContainer width="100%" height={250}>
            <LineChart data={monthly}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="month" tick={{ fontSize: 10 }} />
              <YAxis allowDecimals={false} />
              <Tooltip />
              <Line
                type="monotone"
                dataKey="checks"
                stroke="#5976e8"
                strokeWidth={3}
                dot={{ r: 5 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="chart-card">
          <h3>Common warning signals</h3>
          <p>Most frequently detected warning patterns</p>

          {signals.length === 0 ? (
            <div className="chart-empty">No warning signals recorded yet.</div>
          ) : (
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={signals} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                <XAxis type="number" allowDecimals={false} />
                <YAxis
                  type="category"
                  dataKey="name"
                  width={125}
                  tick={{ fontSize: 10 }}
                />
                <Tooltip />
                <Bar dataKey="count" fill="#9b75df" radius={[0, 6, 6, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>
    </>
  );
}
