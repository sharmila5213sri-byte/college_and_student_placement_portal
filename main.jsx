import React, { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';

const API_BASE = import.meta.env.VITE_API_BASE || 'http://localhost:5000/api';

async function api(path, { method = 'GET', body, auth = true } = {}) {
  const headers = { 'Content-Type': 'application/json' };
  const token = localStorage.getItem('token');
  if (auth && token) headers.Authorization = `Bearer ${token}`;
  const response = await fetch(`${API_BASE}${path}`, {
    method, headers, body: body ? JSON.stringify(body) : undefined
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error || 'Request failed');
  return data;
}

function getUser() {
  try {
    return JSON.parse(localStorage.getItem('user') || 'null');
  } catch {
    return null;
  }
}

function App() {
  const [user, setUser] = useState(getUser);
  const [tab, setTab] = useState('drives');

  useEffect(() => {
    if (user?.role === 'admin' && tab === 'drives') setTab('analytics');
  }, [user]);

  function signOut() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
    setTab('drives');
  }

  if (!user) return <Auth onLogin={setUser} />;
  if (user.role === 'admin') {
    return <Admin user={user} tab={tab} setTab={setTab} signOut={signOut} />;
  }
  if (user.role === 'student') {
    return <Student user={user} tab={tab} setTab={setTab} signOut={signOut} />;
  }
  return <main className="container-app"><p className="error">This account role is not supported by the portal.</p><button className="btn-outline" onClick={signOut}>Sign out</button></main>;
}

function Header({ role, name, signOut }) {
  return <header className="navbar-portal">
    <div className="brand"><span className="dot" />Placement Portal {role && <span className="badge-role">{role}</span>}</div>
    <div className="nav-user">{name && <span>Hi, {name.split(' ')[0]}</span>}{signOut && <button className="nav-link-btn" onClick={signOut}>Sign out</button>}</div>
  </header>;
}

function Tabs({ items, active, onChange }) {
  return <nav className="tabs" aria-label="Dashboard sections">
    {items.map(([id, label]) => <button key={id} className={active === id ? 'active' : ''} onClick={() => onChange(id)}>{label}</button>)}
  </nav>;
}

function Auth({ onLogin }) {
  const [mode, setMode] = useState('login');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setError('');
    setSuccess('');
    setBusy(true);
    const form = new FormData(event.currentTarget);
    const values = Object.fromEntries(form.entries());
    try {
      if (mode === 'register') {
        await api('/auth/register', {
          method: 'POST', auth: false,
          body: {
            ...values, cgpa: Number(values.cgpa),
            active_backlogs: Number(values.active_backlogs),
            graduation_year: Number(values.graduation_year)
          }
        });
        setSuccess('Account created — you can sign in now.');
        setMode('login');
      } else {
        const data = await api('/auth/login', { method: 'POST', auth: false, body: values });
        localStorage.setItem('token', data.token);
        localStorage.setItem('user', JSON.stringify(data.user));
        onLogin(data.user);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return <>
    <Header role="" />
    <main className="container-app auth-container">
      <section className="card-panel">
        <Tabs items={[['login', 'Sign in'], ['register', 'Student sign up']]} active={mode} onChange={value => { setMode(value); setError(''); setSuccess(''); }} />
        <form onSubmit={submit}>
          {mode === 'register' && <>
            <label>Full name</label><input name="name" required />
            <label>College email</label><input type="email" name="email" required />
            <label>Password</label><input type="password" name="password" minLength="8" required />
            <label>Roll number</label><input name="roll_no" required />
            <label>Branch</label>
            <select name="branch" required defaultValue="CSE">
              {['CSE', 'IT', 'ECE', 'EEE', 'MECH', 'CIVIL'].map(branch => <option key={branch}>{branch}</option>)}
            </select>
            <label>Current CGPA</label><input type="number" name="cgpa" step="0.01" min="0" max="10" required />
            <label>Active backlogs</label><input type="number" name="active_backlogs" min="0" defaultValue="0" required />
            <label>Graduation year</label><input type="number" name="graduation_year" defaultValue="2027" required />
          </>}
          {mode === 'login' && <>
            <label>College email</label><input type="email" name="email" required />
            <label>Password</label><input type="password" name="password" required />
          </>}
          <button className={mode === 'login' ? 'btn-primary-portal' : 'btn-amber'} disabled={busy} style={{ width: '100%' }} type="submit">
            {busy ? 'Please wait…' : mode === 'login' ? 'Sign in' : 'Create account'}
          </button>
          {error && <p className="error" role="alert">{error}</p>}
          {success && <p className="success" role="status">{success}</p>}
          {mode === 'login' && <p className="hint">Placement cell staff: use the account created for you by the admin.</p>}
        </form>
      </section>
    </main>
  </>;
}

function Panel({ children, ...props }) {
  return <section {...props} className={`card-panel ${props.className || ''}`}>{children}</section>;
}

function ErrorMessage({ children }) {
  return children ? <p className="error" role="alert">{children}</p> : null;
}

function Student({ user, tab, setTab, signOut }) {
  const [data, setData] = useState([]);
  const [error, setError] = useState('');
  const [profile, setProfile] = useState(null);
  const [busyId, setBusyId] = useState('');
  const [message, setMessage] = useState('');
  const tabs = [['drives', 'Open Drives'], ['applications', 'My Applications'], ['interviews', 'Interviews'], ['notifications', 'Notifications'], ['profile', 'Profile']];

  useEffect(() => {
    let alive = true;
    const endpoints = {
      drives: '/drives',
      applications: '/applications/me',
      interviews: '/interviews/me',
      notifications: '/notifications/me'
    };
    setError('');
    setMessage('');
    setData([]);
    if (tab === 'profile') {
      api('/students/me').then(value => { if (alive) setProfile(value); }).catch(err => { if (alive) setError(err.message); });
    } else {
      api(endpoints[tab]).then(value => { if (alive) setData(value); }).catch(err => { if (alive) setError(err.message); });
    }
    return () => { alive = false; };
  }, [tab]);

  async function apply(drive) {
    setBusyId(drive.drive_id);
    setError('');
    try {
      await api('/applications', { method: 'POST', body: { drive_id: drive.drive_id } });
      setData(current => current.map(item => item.drive_id === drive.drive_id ? { ...item, applied: true } : item));
      setMessage('Application submitted successfully.');
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyId('');
    }
  }

  async function saveProfile(event) {
    event.preventDefault();
    setError('');
    const form = new FormData(event.currentTarget);
    try {
      await api('/students/me', { method: 'PUT', body: Object.fromEntries(form.entries()) });
      setMessage('Profile saved.');
    } catch (err) {
      setError(err.message);
    }
  }

  async function markRead(notification) {
    try {
      await api(`/notifications/${notification.notification_id}/read`, { method: 'PATCH' });
      setData(current => current.map(item => item._id === notification._id ? { ...item, is_read: true } : item));
    } catch (err) {
      setError(err.message);
    }
  }

  return <>
    <Header role="Student" name={user.name} signOut={signOut} />
    <main className="container-app">
      <Tabs items={tabs} active={tab} onChange={setTab} />
      <ErrorMessage>{error}</ErrorMessage>
      {message && <p className="success" role="status">{message}</p>}
      {tab === 'drives' && <DriveList drives={data} busyId={busyId} onApply={apply} />}
      {tab === 'applications' && <ApplicationList applications={data} />}
      {tab === 'interviews' && <InterviewList interviews={data} />}
      {tab === 'notifications' && <NotificationList notifications={data} onRead={markRead} />}
      {tab === 'profile' && profile && <Profile profile={profile} onSave={saveProfile} />}
    </main>
  </>;
}

function DriveList({ drives, busyId, onApply }) {
  if (!drives.length) return <Panel className="card-panel empty-state">No open drives right now — check back soon.</Panel>;
  return drives.map(drive => <Panel key={drive.drive_id}>
    <div className="card-heading">
      <div><h3>{drive.title}</h3><p className="muted">{drive.company_name} · {drive.drive_type}{drive.package_lpa ? ` · ₹${drive.package_lpa} LPA` : ''}</p></div>
      {drive.eligible !== undefined && <span className={`chip ${drive.eligible ? 'chip-eligible' : 'chip-ineligible'}`}>{drive.eligible ? 'Eligible' : 'Not eligible'}</span>}
    </div>
    <p>{drive.description}</p>
    <p className="muted small">Min CGPA {drive.min_cgpa} · Max backlogs {drive.max_backlogs} · Branches: {drive.eligible_branches} · Apply by {new Date(drive.application_deadline).toLocaleDateString()}</p>
    {!drive.eligible && drive.reasons?.length > 0 && <p className="error">{drive.reasons.join(' · ')}</p>}
    <button className="btn-primary-portal" disabled={!drive.eligible || drive.applied || busyId === drive.drive_id} onClick={() => onApply(drive)}>
      {drive.applied ? 'Applied ✓' : busyId === drive.drive_id ? 'Applying…' : 'Apply'}
    </button>
  </Panel>);
}

function Pipeline({ status }) {
  const stages = ['applied', 'shortlisted', 'offered'];
  const idx = stages.indexOf(status);
  return <>
    <div className="pipeline">{stages.map((stage, index) => <React.Fragment key={stage}>
      <div className={`node ${idx >= index ? (idx === index ? 'current' : 'done') : ''}`}>{index + 1}</div>
      {index < stages.length - 1 && <div className={`seg ${idx > index ? 'done' : ''}`} />}
    </React.Fragment>)}</div>
    <div className="pipeline-labels">{['Applied', 'Shortlisted', 'Offered'].map(label => <span key={label}>{label}</span>)}</div>
    {status === 'rejected' && <p><span className="chip chip-rejected">Not selected</span></p>}
  </>;
}

function ApplicationList({ applications }) {
  if (!applications.length) return <Panel className="empty-state">You haven't applied to any drives yet.</Panel>;
  return applications.map(application => <Panel key={application.application_id}>
    <h3>{application.title}</h3>
    <p className="muted">{application.company_name} · {application.drive_type}</p>
    <Pipeline status={application.status} />
  </Panel>);
}

function InterviewList({ interviews }) {
  if (!interviews.length) return <Panel className="empty-state">No interviews scheduled yet.</Panel>;
  return interviews.map(interview => <Panel key={interview.schedule_id} className="card-heading">
    <div><h3>{interview.round_name} — {interview.title}</h3><p className="muted">{interview.company_name} · {new Date(interview.scheduled_at).toLocaleString()} · {interview.mode}{interview.location_or_link ? ` · ${interview.location_or_link}` : ''}</p></div>
    <a className="btn-outline" href={`${API_BASE}/interviews/${interview.schedule_id}/ics`} target="_blank" rel="noreferrer">Add to calendar</a>
  </Panel>);
}

function NotificationList({ notifications, onRead }) {
  if (!notifications.length) return <Panel className="empty-state">No notifications yet.</Panel>;
  return notifications.map(notification => <Panel key={notification.notification_id} style={{ opacity: notification.is_read ? 0.65 : 1 }}>
    <div className="card-heading"><div><p>{notification.message}</p><p className="muted small">{new Date(notification.created_at).toLocaleString()}</p></div>
      {!notification.is_read && <button className="btn-outline" onClick={() => onRead(notification)}>Mark read</button>}
    </div>
  </Panel>);
}

function Profile({ profile, onSave }) {
  return <Panel>
    <div className="grid-2">
      <div><label>Name</label><p>{profile.name}</p></div><div><label>Roll number</label><p>{profile.roll_no}</p></div>
      <div><label>Branch</label><p>{profile.branch}</p></div><div><label>CGPA</label><p>{profile.cgpa}</p></div>
      <div><label>Active backlogs</label><p>{profile.active_backlogs}</p></div><div><label>Graduation year</label><p>{profile.graduation_year}</p></div>
    </div>
    <hr className="separator" />
    <form onSubmit={onSave}>
      <label>Phone</label><input name="phone" defaultValue={profile.phone || ''} />
      <label>Skills (comma-separated)</label><textarea name="skills" rows="2" defaultValue={profile.skills || ''} />
      <label>Resume file path / link</label><input name="resume_path" defaultValue={profile.resume_path || ''} placeholder="e.g. link to uploaded resume" />
      <button className="btn-primary-portal" type="submit">Save profile</button>
    </form>
  </Panel>;
}

function Admin({ user, tab, setTab, signOut }) {
  const [summary, setSummary] = useState(null);
  const [branches, setBranches] = useState([]);
  const [drives, setDrives] = useState([]);
  const [driveId, setDriveId] = useState('');
  const [applicants, setApplicants] = useState([]);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const tabs = [['analytics', 'Analytics'], ['postDrive', 'Post a Drive'], ['applicants', 'Applicants & Shortlisting']];

  useEffect(() => {
    if (tab !== 'analytics') return;
    Promise.all([api('/analytics/summary'), api('/analytics/branch-wise')])
      .then(([totals, branchRows]) => { setSummary(totals); setBranches(branchRows); setError(''); })
      .catch(err => setError(err.message));
  }, [tab]);

  useEffect(() => {
    if (tab !== 'applicants') return;
    api('/drives').then(rows => {
      setDrives(rows);
      if (rows.length) setDriveId(current => current && rows.some(row => row.drive_id === current) ? current : rows[0].drive_id);
    }).catch(err => setError(err.message));
  }, [tab]);

  useEffect(() => {
    if (tab !== 'applicants' || !driveId) return;
    api(`/applications/drive/${driveId}`).then(setApplicants).catch(err => setError(err.message));
  }, [tab, driveId]);

  async function postDrive(event) {
    event.preventDefault();
    setError('');
    setMessage('');
    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    const values = Object.fromEntries(form.entries());
    const rounds = values.rounds.split(',').map((round_name, index) => ({ round_number: index + 1, round_name: round_name.trim() })).filter(round => round.round_name);
    try {
      await api('/drives', { method: 'POST', body: {
        company_name: values.company_name, title: values.title, drive_type: values.drive_type,
        description: values.description, min_cgpa: Number(values.min_cgpa),
        max_backlogs: Number(values.max_backlogs), eligible_branches: values.eligible_branches,
        package_lpa: values.package_lpa ? Number(values.package_lpa) : null,
        application_deadline: values.application_deadline, rounds
      } });
      setMessage('Drive published.');
      formElement.reset();
    } catch (err) {
      setError(err.message);
    }
  }

  async function updateStatus(applicationId, status) {
    if (!status) return;
    setError('');
    try {
      await api(`/applications/${applicationId}/status`, { method: 'PATCH', body: { status } });
      setApplicants(await api(`/applications/drive/${driveId}`));
    } catch (err) {
      setError(err.message);
    }
  }

  return <>
    <Header role="Admin" name={user.name} signOut={signOut} />
    <main className="container-app">
      <Tabs items={tabs} active={tab} onChange={setTab} />
      <ErrorMessage>{error}</ErrorMessage>
      {tab === 'analytics' && <Analytics summary={summary} branches={branches} />}
      {tab === 'postDrive' && <PostDrive onSubmit={postDrive} message={message} />}
      {tab === 'applicants' && <Applicants drives={drives} driveId={driveId} setDriveId={setDriveId} applicants={applicants} onStatus={updateStatus} />}
    </main>
  </>;
}

function Analytics({ summary, branches }) {
  if (!summary) return <p>Loading analytics…</p>;
  const stats = [['total_students', 'Students'], ['total_drives', 'Drives posted'], ['students_placed', 'Students placed'], ['total_offers', 'Total offers']];
  const max = Math.max(1, ...branches.map(row => row.offers));
  return <>
    <Panel><div className="grid-2 stats-grid">{stats.map(([key, label]) => <div className="stat-box" key={key}><div className="num">{summary[key]}</div><div className="lbl">{label}</div></div>)}</div></Panel>
    <Panel><h3>Branch-wise offers</h3>
      {branches.length ? <div className="bar-list">{branches.map(row => <div className="bar-row" key={row.branch}>
        <span>{row.branch}</span><div className="bar-track"><div className="bar-fill" style={{ width: `${Math.max(2, row.offers / max * 100)}%` }} /></div><strong>{row.offers}</strong>
      </div>)}</div> : <p className="muted">No offers have been made yet.</p>}
    </Panel>
  </>;
}

function PostDrive({ onSubmit, message }) {
  return <Panel><h3>Post a new drive</h3>
    <form onSubmit={onSubmit}>
      <div className="grid-2">
        <div><label>Company name</label><input name="company_name" required /></div>
        <div><label>Drive type</label><select name="drive_type"><option value="placement">Placement</option><option value="internship">Internship</option></select></div>
        <div><label>Role / title</label><input name="title" required /></div>
        <div><label>Package (LPA)</label><input type="number" name="package_lpa" step="0.1" min="0" /></div>
        <div><label>Min CGPA</label><input type="number" name="min_cgpa" step="0.01" min="0" max="10" defaultValue="6.0" required /></div>
        <div><label>Max active backlogs</label><input type="number" name="max_backlogs" min="0" defaultValue="0" required /></div>
        <div><label>Eligible branches (comma-separated)</label><input name="eligible_branches" defaultValue="CSE,IT" required /></div>
        <div><label>Application deadline</label><input type="datetime-local" name="application_deadline" required /></div>
      </div>
      <label>Description</label><textarea name="description" rows="3" />
      <label>Interview rounds (comma-separated, in order)</label><input name="rounds" defaultValue="Aptitude Test,Technical Interview,HR Interview" />
      <button className="btn-amber" type="submit">Publish drive</button>
      {message && <p className="success">{message}</p>}
    </form>
  </Panel>;
}

function Applicants({ drives, driveId, setDriveId, applicants, onStatus }) {
  return <>
    <Panel><label htmlFor="drive-select">Select a drive</label><select id="drive-select" value={driveId} onChange={event => setDriveId(event.target.value)}>
      {drives.map(drive => <option key={drive.drive_id} value={drive.drive_id}>{drive.title} — {drive.company_name}</option>)}
    </select></Panel>
    {!drives.length ? <Panel className="empty-state">No drives found.</Panel> : !applicants.length ? <Panel className="empty-state">No applicants yet for this drive.</Panel> :
      <Panel className="table-wrap"><table><thead><tr><th>Name</th><th>Roll No</th><th>Branch</th><th>CGPA</th><th>Status</th><th>Action</th></tr></thead>
        <tbody>{applicants.map(applicant => <tr key={applicant.application_id}>
          <td>{applicant.name}</td><td>{applicant.roll_no}</td><td>{applicant.branch}</td><td>{applicant.cgpa}</td>
          <td><span className={`chip chip-${applicant.status}`}>{applicant.status}</span></td>
          <td><select aria-label={`Update ${applicant.name} status`} defaultValue="" onChange={event => onStatus(applicant.application_id, event.target.value)}>
            <option value="">Update…</option><option value="shortlisted">Shortlist</option><option value="rejected">Reject</option><option value="offered">Make offer</option>
          </select></td>
        </tr>)}</tbody></table>
      </Panel>
    }
  </>;
}

createRoot(document.getElementById('root')).render(<App />);
