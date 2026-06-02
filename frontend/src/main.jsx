import React from 'react';
import ReactDOM from 'react-dom/client';
import { CheckCircle2, ClipboardList, LockKeyhole, LogOut, RefreshCw, Search, Send, ShieldCheck } from 'lucide-react';
import './styles.css';

const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api';
const ADMIN_AUTH_KEY = 'complaintPortalAdminAuth';
const STATUSES = ['OPEN', 'IN_PROGRESS', 'RESOLVED', 'CLOSED', 'REJECTED'];
const EMPTY_FORM = {
  citizenName: '',
  email: '',
  category: 'Civic Services',
  subject: '',
  description: ''
};

function App() {
  const [view, setView] = React.useState('submit');

  return (
    <main className="shell">
      <header className="topbar">
        <div>
          <p className="eyebrow">Citizen Services</p>
          <h1>Online Complaint Portal</h1>
        </div>
        <nav className="tabs" aria-label="Portal sections">
          <button className={view === 'submit' ? 'active' : ''} onClick={() => setView('submit')}>
            <Send size={17} /> Submit
          </button>
          <button className={view === 'track' ? 'active' : ''} onClick={() => setView('track')}>
            <Search size={17} /> Track
          </button>
          <button className={view === 'admin' ? 'active' : ''} onClick={() => setView('admin')}>
            <ShieldCheck size={17} /> Admin
          </button>
        </nav>
      </header>

      {view === 'submit' && <SubmitComplaint />}
      {view === 'track' && <TrackComplaint />}
      {view === 'admin' && <AdminComplaints />}
    </main>
  );
}

function SubmitComplaint() {
  const [form, setForm] = React.useState(EMPTY_FORM);
  const [created, setCreated] = React.useState(null);
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState('');

  function updateField(event) {
    setForm({ ...form, [event.target.name]: event.target.value });
  }

  async function submit(event) {
    event.preventDefault();
    setLoading(true);
    setError('');
    setCreated(null);

    try {
      const response = await fetch(`${API_BASE}/complaints`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form)
      });
      const payload = await readPayload(response);
      setCreated(payload);
      setForm(EMPTY_FORM);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="layout two">
      <form className="panel form-panel" onSubmit={submit}>
        <div className="section-heading">
          <ClipboardList size={22} />
          <h2>Submit a Complaint</h2>
        </div>
        <div className="grid">
          <label>
            Full name
            <input name="citizenName" value={form.citizenName} onChange={updateField} required maxLength="120" />
          </label>
          <label>
            Email
            <input name="email" type="email" value={form.email} onChange={updateField} required maxLength="180" />
          </label>
        </div>
        <label>
          Category
          <select name="category" value={form.category} onChange={updateField}>
            <option>Civic Services</option>
            <option>Water Supply</option>
            <option>Electricity</option>
            <option>Roads and Transport</option>
            <option>Sanitation</option>
            <option>Other</option>
          </select>
        </label>
        <label>
          Subject
          <input name="subject" value={form.subject} onChange={updateField} required maxLength="180" />
        </label>
        <label>
          Description
          <textarea name="description" value={form.description} onChange={updateField} required maxLength="5000" rows="7" />
        </label>
        {error && <p className="alert error">{error}</p>}
        <button className="primary" disabled={loading}>
          {loading ? <RefreshCw className="spin" size={18} /> : <Send size={18} />}
          {loading ? 'Submitting' : 'Submit Complaint'}
        </button>
      </form>

      <aside className="panel status-panel">
        <h2>Complaint Receipt</h2>
        {created ? (
          <ComplaintSummary complaint={created} />
        ) : (
          <div className="empty-state">
            <CheckCircle2 size={38} />
            <p>Your tracking ID and current status will appear here after submission.</p>
          </div>
        )}
      </aside>
    </section>
  );
}

function TrackComplaint() {
  const [trackingId, setTrackingId] = React.useState('');
  const [complaint, setComplaint] = React.useState(null);
  const [error, setError] = React.useState('');
  const [loading, setLoading] = React.useState(false);

  async function track(event) {
    event.preventDefault();
    setLoading(true);
    setError('');
    setComplaint(null);

    try {
      const response = await fetch(`${API_BASE}/complaints/track/${encodeURIComponent(trackingId)}`);
      const payload = await readPayload(response);
      setComplaint(payload);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="layout">
      <form className="panel tracking-panel" onSubmit={track}>
        <div className="section-heading">
          <Search size={22} />
          <h2>Track Status</h2>
        </div>
        <div className="track-row">
          <input
            value={trackingId}
            onChange={(event) => setTrackingId(event.target.value)}
            placeholder="CMP-1234ABCD"
            required
          />
          <button className="primary" disabled={loading}>
            {loading ? <RefreshCw className="spin" size={18} /> : <Search size={18} />}
            Check
          </button>
        </div>
        {error && <p className="alert error">{error}</p>}
        {complaint && <ComplaintSummary complaint={complaint} />}
      </form>
    </section>
  );
}

function AdminComplaints() {
  const [authToken, setAuthToken] = React.useState(() => sessionStorage.getItem(ADMIN_AUTH_KEY) || '');
  const [complaints, setComplaints] = React.useState([]);
  const [selected, setSelected] = React.useState(null);
  const [status, setStatus] = React.useState('IN_PROGRESS');
  const [adminNotes, setAdminNotes] = React.useState('');
  const [message, setMessage] = React.useState('');
  const [loading, setLoading] = React.useState(false);

  React.useEffect(() => {
    if (authToken) {
      loadComplaints(authToken);
    }
  }, [authToken]);

  React.useEffect(() => {
    if (!authToken) return undefined;

    function logoutOnTabClose() {
      fetch(`${API_BASE}/admin/logout`, {
        method: 'POST',
        keepalive: true,
        ...adminRequestOptions(authToken)
      }).catch(() => {});
      sessionStorage.removeItem(ADMIN_AUTH_KEY);
    }

    window.addEventListener('pagehide', logoutOnTabClose);
    return () => window.removeEventListener('pagehide', logoutOnTabClose);
  }, [authToken]);

  if (!authToken) {
    return <AdminLogin onLogin={handleLogin} />;
  }

  function handleLogin(token, loadedComplaints) {
    sessionStorage.setItem(ADMIN_AUTH_KEY, token);
    setAuthToken(token);
    setComplaints(loadedComplaints);
    if (loadedComplaints.length > 0) {
      chooseComplaint(loadedComplaints[0]);
    }
  }

  async function logout() {
    if (authToken) {
      await fetch(`${API_BASE}/admin/logout`, {
        method: 'POST',
        ...adminRequestOptions(authToken)
      }).catch(() => {});
    }
    sessionStorage.removeItem(ADMIN_AUTH_KEY);
    setAuthToken('');
    setComplaints([]);
    setSelected(null);
    setMessage('');
  }

  async function loadComplaints(token = authToken) {
    setLoading(true);
    setMessage('');
    try {
      const response = await fetch(`${API_BASE}/admin/complaints`, adminRequestOptions(token));
      const payload = await readPayload(response);
      setComplaints(payload);
      if (!selected && payload.length > 0) {
        chooseComplaint(payload[0]);
      }
    } catch (err) {
      setMessage(err.message);
    } finally {
      setLoading(false);
    }
  }

  function chooseComplaint(complaint) {
    setSelected(complaint);
    setStatus(complaint.status);
    setAdminNotes(complaint.adminNotes || '');
    setMessage('');
  }

  async function updateComplaint(event) {
    event.preventDefault();
    if (!selected) return;

    setLoading(true);
    setMessage('');
    try {
      const response = await fetch(`${API_BASE}/admin/complaints/${selected.id}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`
        },
        body: JSON.stringify({ status, adminNotes })
      });
      const payload = await readPayload(response);
      setSelected(payload);
      setComplaints((items) => items.map((item) => (item.id === payload.id ? payload : item)));
      setMessage(status === 'CLOSED' ? 'Complaint closed and email notification queued.' : 'Complaint updated.');
    } catch (err) {
      setMessage(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="admin-layout">
      <div className="panel list-panel">
        <div className="list-heading">
          <h2>Admin Queue</h2>
          <div className="admin-actions">
            <button className="icon-button" type="button" onClick={() => loadComplaints()} title="Refresh complaints">
              <RefreshCw size={18} className={loading ? 'spin' : ''} />
            </button>
            <button className="logout-button" type="button" onClick={logout}>
              <LogOut size={17} /> Logout
            </button>
          </div>
        </div>
        <div className="complaint-list">
          {complaints.map((complaint) => (
            <button
              className={`complaint-item ${selected?.id === complaint.id ? 'selected' : ''}`}
              key={complaint.id}
              onClick={() => chooseComplaint(complaint)}
            >
              <span className={`badge ${complaint.status.toLowerCase()}`}>{formatStatus(complaint.status)}</span>
              <strong>{complaint.subject}</strong>
              <small>{complaint.trackingId}</small>
            </button>
          ))}
          {!loading && complaints.length === 0 && <p className="muted">No complaints found.</p>}
        </div>
      </div>

      <form className="panel admin-form" onSubmit={updateComplaint}>
        <h2>Update Complaint</h2>
        {selected ? (
          <>
            <ComplaintSummary complaint={selected} compact />
            <label>
              Status
              <select value={status} onChange={(event) => setStatus(event.target.value)}>
                {STATUSES.map((item) => (
                  <option key={item} value={item}>{formatStatus(item)}</option>
                ))}
              </select>
            </label>
            <label>
              Admin notes
              <textarea value={adminNotes} onChange={(event) => setAdminNotes(event.target.value)} rows="6" maxLength="5000" />
            </label>
            {message && <p className="alert info">{message}</p>}
            <button className="primary" disabled={loading}>
              {loading ? <RefreshCw className="spin" size={18} /> : <ShieldCheck size={18} />}
              Save Update
            </button>
          </>
        ) : (
          <p className="muted">Select a complaint to update its status.</p>
        )}
      </form>
    </section>
  );
}

function AdminLogin({ onLogin }) {
  const [username, setUsername] = React.useState('');
  const [password, setPassword] = React.useState('');
  const [error, setError] = React.useState('');
  const [loading, setLoading] = React.useState(false);

  async function login(event) {
    event.preventDefault();
    setLoading(true);
    setError('');

    try {
      const loginResponse = await fetch(`${API_BASE}/admin/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password })
      });
      const loginPayload = await readPayload(loginResponse);
      const token = loginPayload.token;
      const response = await fetch(`${API_BASE}/admin/complaints`, adminRequestOptions(token));
      const payload = await readPayload(response);
      onLogin(token, payload);
    } catch (err) {
      setError(err.message === 'Request failed' ? 'Invalid admin username or password.' : err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="layout login-layout">
      <form className="panel login-panel" onSubmit={login}>
        <div className="section-heading">
          <LockKeyhole size={22} />
          <h2>Admin Login</h2>
        </div>
        <label>
          Username
          <input value={username} onChange={(event) => setUsername(event.target.value)} autoComplete="username" required />
        </label>
        <label>
          Password
          <input
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            autoComplete="current-password"
            required
          />
        </label>
        {error && <p className="alert error">{error}</p>}
        <button className="primary" disabled={loading}>
          {loading ? <RefreshCw className="spin" size={18} /> : <ShieldCheck size={18} />}
          {loading ? 'Signing in' : 'Login'}
        </button>
      </form>
    </section>
  );
}

function ComplaintSummary({ complaint, compact = false }) {
  return (
    <div className={`summary ${compact ? 'compact' : ''}`}>
      <div className="summary-head">
        <span className={`badge ${complaint.status.toLowerCase()}`}>{formatStatus(complaint.status)}</span>
        <strong>{complaint.trackingId}</strong>
      </div>
      <dl>
        <div><dt>Subject</dt><dd>{complaint.subject}</dd></div>
        <div><dt>Category</dt><dd>{complaint.category}</dd></div>
        <div><dt>Name</dt><dd>{complaint.citizenName}</dd></div>
        <div><dt>Email</dt><dd>{complaint.email}</dd></div>
        {!compact && <div><dt>Description</dt><dd>{complaint.description}</dd></div>}
        {complaint.adminNotes && <div><dt>Admin notes</dt><dd>{complaint.adminNotes}</dd></div>}
        <div><dt>Created</dt><dd>{formatDate(complaint.createdAt)}</dd></div>
        {complaint.closedAt && <div><dt>Closed</dt><dd>{formatDate(complaint.closedAt)}</dd></div>}
      </dl>
    </div>
  );
}

async function readPayload(response) {
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    if (response.status === 401 || response.status === 403) {
      throw new Error('Invalid admin username or password.');
    }
    throw new Error(payload.message || 'Request failed');
  }
  return payload;
}

function adminRequestOptions(token) {
  return {
    headers: {
      Authorization: `Bearer ${token}`
    }
  };
}

function formatStatus(status) {
  return status.replaceAll('_', ' ').toLowerCase().replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function formatDate(value) {
  if (!value) return 'Not available';
  return new Intl.DateTimeFormat(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short'
  }).format(new Date(value));
}

ReactDOM.createRoot(document.getElementById('root')).render(<App />);
