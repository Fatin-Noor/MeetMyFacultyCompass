import {
  useState,
  ArrowRight,
  CheckCircle2,
  Compass,
  Moon,
  Sparkles,
  Sun,
  Button,
  Field,
  Input,
  Notice,
  Select,
  errorMessage,
  useAuth,
  useTheme
} from '../components/PageDependencies.js';

export default function LoginPage() {
  const { login, register } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'student' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const set = (key, value) => setForm((old) => ({ ...old, [key]: value }));

  const submit = async (event) => {
    event.preventDefault();
    setError('');
    setBusy(true);
    try {
      if (mode === 'login') await login(form.email, form.password);
      else await register(form);
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="auth-screen">
      <div className="auth-visual">
        <div className="brand-lockup">
          <div className="brand-mark">
            <Compass size={22} />
          </div>
          <span>
            MeetMyFaculty <b>Compass</b>
          </span>
        </div>

        <div className="auth-hero-copy">
          <div className="hero-kicker">
            <Sparkles size={14} /> University Academic Support Platform
          </div>
          <h1>
            Find the right
            <br />
            <em>guidance.</em>
            <br />
            Move forward.
          </h1>
          <p>
            One unified academic workspace for faculty discovery, learning materials, private support,
            consultation scheduling, and milestone progress tracking.
          </p>
          <div className="hero-feature-list">
            <span>
              <CheckCircle2 size={16} /> AI-assisted faculty & course discovery
            </span>
            <span>
              <CheckCircle2 size={16} /> Private academic support & meeting scheduling
            </span>
            <span>
              <CheckCircle2 size={16} /> Role-separated progress, reviews & notifications
            </span>
          </div>
        </div>

        <div className="auth-footnote">MeetMyFaculty Compass · Modern University Academic SaaS</div>
      </div>

      <div className="auth-form-side">
        <button
          type="button"
          className="auth-theme-toggle topbar-icon-btn"
          onClick={toggleTheme}
          title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
          aria-label="Toggle theme"
        >
          {theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}
        </button>

        <div className="auth-form-wrap">
          <div className="mobile-brand brand-lockup">
            <div className="brand-mark">
              <Compass size={20} />
            </div>
            <span>
              MeetMyFaculty <b>Compass</b>
            </span>
          </div>

          <div className="auth-heading">
            <div className="eyebrow">ACADEMIC WORKSPACE</div>
            <h2>{mode === 'login' ? 'Sign in to Compass' : 'Create your account'}</h2>
            <p>
              {mode === 'login'
                ? 'Continue your academic journey across your courses and faculty network.'
                : 'Register with your institutional email address.'}
            </p>
          </div>

          {error && <Notice tone="error">{error}</Notice>}

          <form onSubmit={submit} className="stack-form">
            {mode === 'register' && (
              <>
                <Field label="Full name">
                  <Input
                    value={form.name}
                    onChange={(e) => set('name', e.target.value)}
                    placeholder="Your full name"
                    required
                  />
                </Field>
                <Field label="Account type">
                  <Select value={form.role} onChange={(e) => set('role', e.target.value)}>
                    <option value="student">Student</option>
                    <option value="faculty">Faculty member</option>
                  </Select>
                </Field>
              </>
            )}

            <Field label="Institutional email">
              <Input
                type="email"
                value={form.email}
                onChange={(e) => set('email', e.target.value)}
                placeholder="name@university.edu"
                required
              />
            </Field>

            <Field label="Password">
              <Input
                type="password"
                value={form.password}
                onChange={(e) => set('password', e.target.value)}
                placeholder="At least 8 characters"
                required
                minLength={8}
              />
            </Field>

            <Button type="submit" disabled={busy} className="auth-submit-btn">
              {busy ? 'Please wait…' : mode === 'login' ? 'Sign in' : 'Create account'}
              <ArrowRight size={16} />
            </Button>
          </form>

          <div className="auth-switch">
            {mode === 'login' ? 'New to Compass?' : 'Already have an account?'}{' '}
            <button
              type="button"
              onClick={() => {
                setError('');
                setMode(mode === 'login' ? 'register' : 'login');
              }}
            >
              {mode === 'login' ? 'Create an account' : 'Sign in'}
            </button>
          </div>

          <div className="auth-legal">
            Role-based access · Protect real student and faculty information before deployment.
          </div>
        </div>
      </div>
    </div>
  );
}
