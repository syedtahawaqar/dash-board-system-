import { useState } from "react";

const users = () => { try { return JSON.parse(localStorage.getItem("nova_users")) || []; } catch { return []; } };
const emailOk = (e) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e);

function strength(p) {
  let s = 0;
  if (p.length >= 8) s++;
  if (/[A-Z]/.test(p) && /[a-z]/.test(p)) s++;
  if (/\d/.test(p)) s++;
  if (/[^A-Za-z0-9]/.test(p)) s++;
  return s;
}
const LABELS = ["Too short", "Weak", "Okay", "Good", "Strong"];

function Field({ label, error, children }) {
  return (
    <label className="field">
      <span>{label}</span>
      {children}
      {error && <em className="err" role="alert">{error}</em>}
    </label>
  );
}

export default function Auth({ onAuth, theme, onToggleTheme }) {
  const [mode, setMode] = useState("login");
  const [f, setF] = useState({ name: "", email: "", password: "", confirm: "" });
  const [show, setShow] = useState(false);
  const [errs, setErrs] = useState({});
  const [busy, setBusy] = useState(false);
  const signup = mode === "signup";
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const sc = strength(f.password);

  const switchMode = (m) => { setMode(m); setErrs({}); };

  const submit = (e) => {
    e.preventDefault();
    const er = {};
    if (signup && f.name.trim().length < 2) er.name = "Enter your full name.";
    if (!emailOk(f.email)) er.email = "Enter a valid email address.";
    if (f.password.length < 8) er.password = "Use at least 8 characters.";
    if (signup && f.confirm !== f.password) er.confirm = "Passwords do not match.";
    setErrs(er);
    if (Object.keys(er).length) return;

    setBusy(true);
    setTimeout(() => {
      const list = users();
      const email = f.email.trim().toLowerCase();
      const found = list.find((u) => u.email === email);
      if (signup) {
        if (found) { setErrs({ email: "This email already has an account. Sign in instead." }); }
        else {
          const u = { name: f.name.trim(), email, password: f.password };
          localStorage.setItem("nova_users", JSON.stringify([...list, u]));
          onAuth({ name: u.name, email });
        }
      } else if (!found || found.password !== f.password) {
        setErrs({ password: "Email or password is incorrect." });
      } else onAuth({ name: found.name, email });
      setBusy(false);
    }, 700);
  };

  return (
    <main className="auth">
      <section className="auth-art" aria-hidden="true">
        <div className="orb o1" /><div className="orb o2" /><div className="orb o3" />
        <div className="brand"><b>N</b>Nova</div>
        <div className="art-copy">
          <h1>Every number you track, in one calm place.</h1>
          <p>Revenue, users and activity update together, so you spend less time hunting and more time deciding.</p>
        </div>
        <div className="glass-card">
          <small>This week</small>
          <strong>+24.8%</strong>
          <svg viewBox="0 0 200 50" preserveAspectRatio="none">
            <path d="M0 40 C25 38 35 20 60 24 S100 44 125 22 S170 6 200 10" />
          </svg>
        </div>
      </section>

      <section className="auth-panel">
        <button className="icon-btn top-right" onClick={onToggleTheme} aria-label="Switch theme">
          {theme === "dark" ? "☀" : "☾"}
        </button>
        <form className="auth-form" onSubmit={submit} noValidate>
          <h2>{signup ? "Create your account" : "Welcome back"}</h2>
          <p className="muted">
            {signup ? "Start in under a minute. No card needed." : "Sign in to open your dashboard."}
          </p>

          {signup && (
            <Field label="Full name" error={errs.name}>
              <input value={f.name} onChange={set("name")} placeholder="Ayesha Khan" autoComplete="name" />
            </Field>
          )}
          <Field label="Email" error={errs.email}>
            <input type="email" value={f.email} onChange={set("email")} placeholder="you@example.com" autoComplete="email" />
          </Field>
          <Field label="Password" error={errs.password}>
            <div className="pw">
              <input type={show ? "text" : "password"} value={f.password} onChange={set("password")}
                placeholder="At least 8 characters" autoComplete={signup ? "new-password" : "current-password"} />
              <button type="button" className="link" onClick={() => setShow(!show)}>{show ? "Hide" : "Show"}</button>
            </div>
          </Field>

          {signup && (
            <>
              <div className="meter" aria-live="polite">
                <div className="bars">{[1, 2, 3, 4].map((i) => <i key={i} className={i <= sc ? `on s${sc}` : ""} />)}</div>
                <small>{f.password ? LABELS[sc] : "Password strength"}</small>
              </div>
              <Field label="Confirm password" error={errs.confirm}>
                <input type={show ? "text" : "password"} value={f.confirm} onChange={set("confirm")}
                  placeholder="Type it again" autoComplete="new-password" />
              </Field>
            </>
          )}

          <button className="btn primary" disabled={busy}>
            {busy ? <span className="spin" /> : signup ? "Create account" : "Sign in"}
          </button>

          <p className="switch">
            {signup ? "Already have an account?" : "New to Nova?"}{" "}
            <button type="button" className="link" onClick={() => switchMode(signup ? "login" : "signup")}>
              {signup ? "Sign in" : "Create an account"}
            </button>
          </p>
        </form>
      </section>
    </main>
  );
}
