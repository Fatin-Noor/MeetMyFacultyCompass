import {
  useEffect,
  useState,
  Avatar,
  Badge,
  Bell,
  Button,
  Empty,
  Field,
  Globe,
  Input,
  KeyRound,
  Lock,
  Moon,
  Notice,
  PageTitle,
  Panel,
  Plus,
  Select,
  Settings,
  ShieldCheck,
  Spinner,
  Sun,
  TabBar,
  Textarea,
  Trash2,
  UserRound,
  api,
  errorMessage,
  useAuth,
  useTheme
} from '../components/PageDependencies.js';

const ARRAY_KEYS = [
  'courses',
  'weakSubjects',
  'goals',
  'expertise',
  'coursesTaught',
  'supportTopics',
  'academicQualifications',
  'teachingExperience',
  'researchInterests',
  'publications',
  'awardsAndScholarships',
  'technicalSkills'
];

export default function ProfileSettingsPage({ initialTab }) {
  const { user, refreshUser } = useAuth();
  const { theme, setTheme } = useTheme();
  const [tab, setTab] = useState(initialTab || 'profile');
  const [form, setForm] = useState(null);
  const [slots, setSlots] = useState([]);
  const [newSlot, setNewSlot] = useState({ day: 'Sunday', start: '14:00', end: '16:00' });
  const [pictureUrl, setPictureUrl] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (initialTab && ['profile', 'settings'].includes(initialTab)) {
      setTab(initialTab);
    }
  }, [initialTab]);

  useEffect(() => {
    api
      .get('/profile')
      .then(({ data }) => {
        const u = data.user || {};
        const hydrated = { ...u };
        ARRAY_KEYS.forEach((k) => {
          hydrated[k] = (u[k] || []).join(', ');
        });
        setForm(hydrated);
        setSlots(Array.isArray(u.availability) ? u.availability : []);
        setPictureUrl(u.profilePicture || '');
      })
      .catch((e) => setError(errorMessage(e)));
  }, []);

  if (!form) return error ? <Notice tone="error">{error}</Notice> : <Spinner label="Loading your profile…" />;

  const set = (key, value) => setForm((old) => ({ ...old, [key]: value }));

  const saveProfile = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    setMessage('');
    try {
      const payload = { ...form };
      ARRAY_KEYS.forEach((k) => {
        payload[k] = String(form[k] || '')
          .split(',')
          .map((x) => x.trim())
          .filter(Boolean);
      });
      if (form.role === 'faculty') {
        payload.availability = slots.filter((s) => s.day && s.start && s.end);
      }
      delete payload.id;
      delete payload.email;
      delete payload.role;
      delete payload.accountStatus;
      delete payload.isActive;
      delete payload.createdAt;

      await api.put('/profile', payload);
      await refreshUser();
      setMessage('Your academic profile has been updated.');
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const savePicture = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    setMessage('');
    try {
      await api.patch('/users/me', { profilePicture: pictureUrl.trim() });
      await refreshUser();
      setForm((prev) => ({ ...prev, profilePicture: pictureUrl.trim() }));
      setMessage('Profile picture updated.');
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const addSlot = () => {
    if (!newSlot.day || !newSlot.start || !newSlot.end) return;
    setSlots((prev) => [...prev, { ...newSlot }]);
  };

  const removeSlot = (index) => {
    setSlots((prev) => prev.filter((_, idx) => idx !== index));
  };

  return (
    <>
      <PageTitle
        eyebrow="PROFILE & ACCOUNT"
        title="My Profile & Settings"
        subtitle="Manage your academic profile details, consultation preferences, and workspace appearance."
      />

      <Notice tone="success" onClose={() => setMessage('')}>{message}</Notice>
      <Notice tone="error" onClose={() => setError('')}>{error}</Notice>

      <div className="profile-hero-card">
        <Avatar name={form.name} src={form.profilePicture || pictureUrl} size="xl" />
        <div className="profile-hero-info">
          <div className="profile-hero-name">
            <h2>{form.name}</h2>
            <Badge tone="blue">{form.role}</Badge>
            {form.accountStatus && <Badge tone="green">{form.accountStatus}</Badge>}
          </div>
          <p>
            {form.designation ? `${form.designation} · ` : ''}
            {form.department || 'Department not set'}
            {form.studentId ? ` · ID: ${form.studentId}` : ''}
            {form.semester && form.role === 'student' ? ` · ${form.semester}` : ''}
          </p>
          <small>{form.email}</small>
        </div>
      </div>

      <TabBar
        active={tab}
        onChange={setTab}
        tabs={[
          { id: 'profile', label: 'My Profile', icon: UserRound },
          { id: 'settings', label: 'Account Settings', icon: Settings }
        ]}
      />

      {tab === 'profile' && (
        <form onSubmit={saveProfile} className="stack-form">
          <Panel title="Personal information" subtitle="Core identity and academic contact details">
            <div className="form-grid">
              <Field label="Full name">
                <Input value={form.name || ''} onChange={(e) => set('name', e.target.value)} required />
              </Field>
              <Field label="Institutional email">
                <Input value={form.email || ''} disabled />
              </Field>
              <Field label="Department">
                <Input
                  value={form.department || ''}
                  onChange={(e) => set('department', e.target.value)}
                  placeholder="e.g. Software Engineering"
                />
              </Field>
              <Field label="Phone number">
                <Input
                  value={form.phone || ''}
                  onChange={(e) => set('phone', e.target.value)}
                  placeholder="Optional contact number"
                />
              </Field>

              {form.role === 'student' ? (
                <>
                  <Field label="Student ID">
                    <Input
                      value={form.studentId || ''}
                      onChange={(e) => set('studentId', e.target.value)}
                      placeholder="e.g. 241-35-288"
                    />
                  </Field>
                  <Field label="Current semester">
                    <Input
                      value={form.semester || ''}
                      onChange={(e) => set('semester', e.target.value)}
                      placeholder="e.g. 7th semester"
                    />
                  </Field>
                </>
              ) : (
                <>
                  <Field label="Designation">
                    <Input
                      value={form.designation || ''}
                      onChange={(e) => set('designation', e.target.value)}
                      placeholder="e.g. Assistant Professor"
                    />
                  </Field>
                  <Field label="Personal webpage">
                    <Input
                      type="url"
                      value={form.personalWebpage || ''}
                      onChange={(e) => set('personalWebpage', e.target.value)}
                      placeholder="https://..."
                    />
                  </Field>
                </>
              )}

              <Field label="Preferred support mode">
                <Select
                  value={form.supportPreference || 'Any'}
                  onChange={(e) => set('supportPreference', e.target.value)}
                >
                  <option value="Any">Any</option>
                  <option value="In-person">In-person</option>
                  <option value="Online">Online</option>
                </Select>
              </Field>
              <Field label="Preferred meeting time">
                <Input
                  value={form.preferredMeetingTime || ''}
                  onChange={(e) => set('preferredMeetingTime', e.target.value)}
                  placeholder="e.g. Sunday & Tuesday afternoons"
                />
              </Field>
            </div>
          </Panel>

          {form.role === 'student' ? (
            <>
              <Panel
                title="Academic information & interests"
                subtitle="Used by Compass to personalize faculty recommendations and support routing"
              >
                <div className="form-grid">
                  <Field label="Registered courses" hint="Separate courses with commas">
                    <Input
                      value={form.courses || ''}
                      onChange={(e) => set('courses', e.target.value)}
                      placeholder="Data Structures, Database Systems"
                    />
                  </Field>
                  <Field label="Topics needing extra support" hint="Separate topics with commas">
                    <Input
                      value={form.weakSubjects || ''}
                      onChange={(e) => set('weakSubjects', e.target.value)}
                      placeholder="Recursion, SQL Joins"
                    />
                  </Field>
                  <Field label="Skills & technical interests" hint="Separate items with commas">
                    <Input
                      value={form.technicalSkills || ''}
                      onChange={(e) => set('technicalSkills', e.target.value)}
                      placeholder="Java, React, Python, UI/UX"
                    />
                  </Field>
                  <Field label="Academic qualifications" hint="Separate items with commas">
                    <Input
                      value={form.academicQualifications || ''}
                      onChange={(e) => set('academicQualifications', e.target.value)}
                      placeholder="HSC Science, BSc in Software Engineering"
                    />
                  </Field>
                </div>
                <div className="mt-md">
                  <Field label="Learning goals" hint="Separate goals with commas">
                    <Textarea
                      rows={2}
                      value={form.goals || ''}
                      onChange={(e) => set('goals', e.target.value)}
                      placeholder="Master algorithms, build full-stack portfolio projects"
                    />
                  </Field>
                </div>
              </Panel>

              <Panel title="Achievements & academic portfolio" subtitle="Highlight awards, publications, and project links">
                <div className="form-grid">
                  <Field label="Achievements & scholarships" hint="Separate items with commas">
                    <Textarea
                      rows={2}
                      value={form.awardsAndScholarships || ''}
                      onChange={(e) => set('awardsAndScholarships', e.target.value)}
                      placeholder="Dean's List, Hackathon Finalist"
                    />
                  </Field>
                  <Field label="Portfolio / publications" hint="Separate items or URLs with commas">
                    <Textarea
                      rows={2}
                      value={form.publications || ''}
                      onChange={(e) => set('publications', e.target.value)}
                      placeholder="GitHub portfolio, paper title"
                    />
                  </Field>
                </div>
              </Panel>
            </>
          ) : (
            <>
              <Panel
                title="Expertise, courses & research"
                subtitle="Powers Faculty Directory discovery and Smart Faculty Search matching"
              >
                <div className="form-grid">
                  <Field label="Courses taught" hint="Separate courses with commas">
                    <Input
                      value={form.coursesTaught || ''}
                      onChange={(e) => set('coursesTaught', e.target.value)}
                      placeholder="Data Structures, Algorithms"
                    />
                  </Field>
                  <Field label="Areas of expertise" hint="Separate topics with commas">
                    <Input
                      value={form.expertise || ''}
                      onChange={(e) => set('expertise', e.target.value)}
                      placeholder="Recursion, C++, Trees, Graphs"
                    />
                  </Field>
                  <Field label="Support topics" hint="Separate topics with commas">
                    <Input
                      value={form.supportTopics || ''}
                      onChange={(e) => set('supportTopics', e.target.value)}
                      placeholder="Exam prep, Debugging, Project guidance"
                    />
                  </Field>
                  <Field label="Research interests" hint="Separate interests with commas">
                    <Input
                      value={form.researchInterests || ''}
                      onChange={(e) => set('researchInterests', e.target.value)}
                      placeholder="Machine Learning, NLP, Software Testing"
                    />
                  </Field>
                  <Field label="Academic qualifications" hint="Separate degrees with commas">
                    <Input
                      value={form.academicQualifications || ''}
                      onChange={(e) => set('academicQualifications', e.target.value)}
                      placeholder="PhD in CS, MSc in SE"
                    />
                  </Field>
                  <Field label="Professional & teaching experience" hint="Separate roles with commas">
                    <Input
                      value={form.teachingExperience || ''}
                      onChange={(e) => set('teachingExperience', e.target.value)}
                      placeholder="Lecturer at DIU (2022–Present)"
                    />
                  </Field>
                  <Field label="Publications" hint="Separate titles with commas">
                    <Textarea
                      rows={2}
                      value={form.publications || ''}
                      onChange={(e) => set('publications', e.target.value)}
                    />
                  </Field>
                  <Field label="Awards & scholarships" hint="Separate items with commas">
                    <Textarea
                      rows={2}
                      value={form.awardsAndScholarships || ''}
                      onChange={(e) => set('awardsAndScholarships', e.target.value)}
                    />
                  </Field>
                </div>
              </Panel>

              <Panel
                title="Weekly consultation availability"
                subtitle="Add recurring weekly hours when students can request consultations"
              >
                <div className="availability-builder">
                  <div className="form-grid cols-4">
                    <Field label="Day">
                      <Select
                        value={newSlot.day}
                        onChange={(e) => setNewSlot({ ...newSlot, day: e.target.value })}
                      >
                        {['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'].map(
                          (d) => (
                            <option key={d} value={d}>{d}</option>
                          )
                        )}
                      </Select>
                    </Field>
                    <Field label="Start time">
                      <Input
                        type="time"
                        value={newSlot.start}
                        onChange={(e) => setNewSlot({ ...newSlot, start: e.target.value })}
                      />
                    </Field>
                    <Field label="End time">
                      <Input
                        type="time"
                        value={newSlot.end}
                        onChange={(e) => setNewSlot({ ...newSlot, end: e.target.value })}
                      />
                    </Field>
                    <div className="smart-submit-align">
                      <Button type="button" variant="secondary" onClick={addSlot}>
                        <Plus size={14} /> Add slot
                      </Button>
                    </div>
                  </div>

                  {slots.length ? (
                    <div className="list-stack mt-md">
                      {slots.map((s, idx) => (
                        <div className="case-row" key={`${s.day}-${s.start}-${idx}`}>
                          <div className="row-main">
                            <strong>{s.day}</strong>
                            <small>{s.start} – {s.end}</small>
                          </div>
                          <Button type="button" size="sm" variant="ghost" onClick={() => removeSlot(idx)}>
                            <Trash2 size={14} />
                          </Button>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="muted-note mt-sm">No consultation slots added yet.</p>
                  )}
                </div>
              </Panel>
            </>
          )}

          <div className="form-footer">
            <span className="muted-note">
              Changes are saved directly to your university Compass profile.
            </span>
            <Button type="submit" disabled={busy}>
              {busy ? 'Saving profile…' : 'Save profile changes'}
            </Button>
          </div>
        </form>
      )}

      {tab === 'settings' && (
        <div className="content-grid">
          <Panel title="Profile picture" subtitle="Provide an image URL for your workspace avatar">
            <form className="stack-form" onSubmit={savePicture}>
              <div className="picture-preview-row">
                <Avatar name={form.name} src={pictureUrl} size="lg" />
                <Field label="Avatar image URL" className="flex-1">
                  <Input
                    type="url"
                    value={pictureUrl}
                    onChange={(e) => setPictureUrl(e.target.value)}
                    placeholder="https://example.edu/avatar.jpg"
                  />
                </Field>
              </div>
              <div className="btn-row">
                <Button type="submit" disabled={busy}>
                  Save avatar URL
                </Button>
                {pictureUrl && (
                  <Button
                    type="button"
                    variant="secondary"
                    onClick={() => setPictureUrl('')}
                  >
                    Clear
                  </Button>
                )}
              </div>
            </form>
          </Panel>

          <Panel title="Theme & appearance" subtitle="Switch between Light Mode and Dark Mode anytime">
            <div className="theme-choice-grid">
              <button
                type="button"
                className={`theme-choice-card ${theme === 'light' ? 'active' : ''}`}
                onClick={() => setTheme('light')}
              >
                <Sun size={20} />
                <b>Light Mode</b>
                <small>Clean white & soft grey university workspace</small>
              </button>
              <button
                type="button"
                className={`theme-choice-card ${theme === 'dark' ? 'active' : ''}`}
                onClick={() => setTheme('dark')}
              >
                <Moon size={20} />
                <b>Dark Mode</b>
                <small>High-contrast navy & slate night workspace</small>
              </button>
            </div>
          </Panel>

          <Panel title="Password & security" subtitle="Account credential management">
            <div className="helper-box">
              <KeyRound size={18} />
              <div>
                <b>Password updates require backend endpoint support</b>
                <p className="muted-note mt-xs">
                  Your current Express API authenticates via JWT (`/api/auth/login`) and does not yet expose
                  a password-change endpoint (`/api/auth/change-password`). Contact an administrator or add a
                  verified password-update route before enabling self-service password resets.
                </p>
              </div>
            </div>
          </Panel>

          <Panel title="Privacy & notification settings" subtitle="Role-based data visibility and alerts">
            <div className="list-stack">
              <div className="case-row">
                <div className="row-icon">
                  <Lock size={16} />
                </div>
                <div className="row-main">
                  <strong>Role-separated privacy</strong>
                  <small>
                    Private student reviews are restricted to faculty/admin; student-to-faculty ratings remain
                    strictly hidden from faculty.
                  </small>
                </div>
                <Badge tone="green">Enforced</Badge>
              </div>
              <div className="case-row">
                <div className="row-icon">
                  <Bell size={16} />
                </div>
                <div className="row-main">
                  <strong>In-app deadline & meeting reminders</strong>
                  <small>
                    Automatic 24-hour reminders are synchronized whenever you open Notifications.
                  </small>
                </div>
                <Badge tone="blue">In-app</Badge>
              </div>
              <div className="case-row">
                <div className="row-icon">
                  <ShieldCheck size={16} />
                </div>
                <div className="row-main">
                  <strong>Account status</strong>
                  <small>Current role: {user.role}</small>
                </div>
                <Badge tone="green">{form.accountStatus || 'approved'}</Badge>
              </div>
            </div>
          </Panel>
        </div>
      )}
    </>
  );
}
