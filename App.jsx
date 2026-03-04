import { useState } from "react";

const API = "http://localhost:5000/api";

// ──── Auth Service ────────────────────────────────────────────────────────────
const authService = {
  register: (data) =>
    fetch(`${API}/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    }).then((r) => r.json().then((d) => ({ ok: r.ok, ...d }))),

  login: (data) =>
    fetch(`${API}/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    }).then((r) => r.json().then((d) => ({ ok: r.ok, ...d }))),

  guest: () =>
    fetch(`${API}/guest`, { method: "POST" }).then((r) =>
      r.json().then((d) => ({ ok: r.ok, ...d }))
    ),
};

// ──── Icons ──────────────────────────────────────────────────────────────────
const EyeIcon = ({ open }) => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    {open ? (
      <>
        <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
        <circle cx="12" cy="12" r="3" />
      </>
    ) : (
      <>
        <path d="M17.94 17.94A10.07 10.07 0 0112 20c-7 0-11-8-11-8a18.45 18.45 0 015.06-5.94" />
        <path d="M9.9 4.24A9.12 9.12 0 0112 4c7 0 11 8 11 8a18.5 18.5 0 01-2.16 3.19" />
        <line x1="1" y1="1" x2="23" y2="23" />
      </>
    )}
  </svg>
);

const UserIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2" />
    <circle cx="12" cy="7" r="4" />
  </svg>
);

const MailIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
    <polyline points="22,6 12,13 2,6" />
  </svg>
);

const LockIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
    <path d="M7 11V7a5 5 0 0110 0v4" />
  </svg>
);

// ──── Dashboard (after login) ─────────────────────────────────────────────────
function Dashboard({ user, onLogout }) {
  const isGuest = user.role === "guest";
  return (
    <div style={styles.dashWrap}>
      <div style={styles.dashCard}>
        <div style={styles.dashAvatar}>
          {user.username.charAt(0).toUpperCase()}
        </div>
        <h2 style={styles.dashTitle}>
          {isGuest ? "Bienvenue, Invité 👋" : `Bonjour, ${user.username} !`}
        </h2>
        <p style={styles.dashSub}>
          {isGuest
            ? "Vous naviguez en mode invité. Créez un compte pour accéder à toutes les fonctionnalités."
            : "Vous êtes connecté avec succès. Profitez de toutes les fonctionnalités."}
        </p>
        <div style={styles.dashBadge}>
          <span style={{ ...styles.badge, background: isGuest ? "#f59e0b22" : "#10b98122", color: isGuest ? "#f59e0b" : "#10b981" }}>
            {isGuest ? "🔒 Mode invité" : "✓ Compte vérifié"}
          </span>
        </div>
        <button onClick={onLogout} style={styles.logoutBtn}>
          Se déconnecter
        </button>
      </div>
    </div>
  );
}

// ──── Input Component ─────────────────────────────────────────────────────────
function Input({ icon, type, placeholder, value, onChange, rightEl }) {
  return (
    <div style={styles.inputWrap}>
      <span style={styles.inputIcon}>{icon}</span>
      <input
        type={type}
        placeholder={placeholder}
        value={value}
        onChange={onChange}
        style={styles.input}
        autoComplete="off"
      />
      {rightEl && <span style={styles.inputRight}>{rightEl}</span>}
    </div>
  );
}

// ──── Auth Page ───────────────────────────────────────────────────────────────
export default function App() {
  const [mode, setMode] = useState("login"); // "login" | "register"
  const [form, setForm] = useState({ username: "", email: "", password: "" });
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [user, setUser] = useState(null);
  const [animating, setAnimating] = useState(false);

  const update = (field) => (e) => {
    setForm((f) => ({ ...f, [field]: e.target.value }));
    setError("");
  };

  const switchMode = (newMode) => {
    setAnimating(true);
    setTimeout(() => {
      setMode(newMode);
      setError("");
      setForm({ username: "", email: "", password: "" });
      setAnimating(false);
    }, 200);
  };

  const handleLogin = async () => {
    setLoading(true);
    const res = await authService.login({ email: form.email, password: form.password });
    setLoading(false);
    if (!res.ok) return setError(res.error);
    localStorage.setItem("token", res.token);
    setUser({ username: res.username, role: "user" });
  };

  const handleRegister = async () => {
    setLoading(true);
    const res = await authService.register(form);
    setLoading(false);
    if (!res.ok) return setError(res.error);
    localStorage.setItem("token", res.token);
    setUser({ username: res.username, role: "user" });
  };

  const handleGuest = async () => {
    setLoading(true);
    const res = await authService.guest();
    setLoading(false);
    if (!res.ok) return setError("Erreur lors de la connexion invitée");
    localStorage.setItem("token", res.token);
    setUser({ username: "Invité", role: "guest" });
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    setUser(null);
    setForm({ username: "", email: "", password: "" });
  };

  if (user) return <Dashboard user={user} onLogout={handleLogout} />;

  return (
    <div style={styles.page}>
      {/* Background blobs */}
      <div style={styles.blob1} />
      <div style={styles.blob2} />
      <div style={styles.blob3} />

      <div style={{ ...styles.card, opacity: animating ? 0 : 1, transform: animating ? "translateY(10px)" : "translateY(0)", transition: "all 0.2s ease" }}>
        {/* Header */}
        <div style={styles.logoWrap}>
          <img
            src="/iris_impact_risks_insurance_solutions_logo.png"
            alt="IRIS Logo"
            style={styles.logoImg}
          />
        </div>
        <h1 style={styles.title}>
          {mode === "login" ? "Bon retour" : "Créer un compte"}
        </h1>
        <p style={styles.subtitle}>
          {mode === "login"
            ? "Connectez-vous pour continuer"
            : "Rejoignez-nous dès aujourd'hui"}
        </p>

        {/* Tabs */}
        <div style={styles.tabs}>
          <button
            style={{ ...styles.tab, ...(mode === "login" ? styles.tabActive : {}) }}
            onClick={() => switchMode("login")}
          >
            Connexion
          </button>
          <button
            style={{ ...styles.tab, ...(mode === "register" ? styles.tabActive : {}) }}
            onClick={() => switchMode("register")}
          >
            Inscription
          </button>
        </div>

        {/* Form */}
        <div style={styles.form}>
          {mode === "register" && (
            <Input
              icon={<UserIcon />}
              type="text"
              placeholder="Nom d'utilisateur"
              value={form.username}
              onChange={update("username")}
            />
          )}
          <Input
            icon={<MailIcon />}
            type="email"
            placeholder="Adresse email"
            value={form.email}
            onChange={update("email")}
          />
          <Input
            icon={<LockIcon />}
            type={showPass ? "text" : "password"}
            placeholder="Mot de passe"
            value={form.password}
            onChange={update("password")}
            rightEl={
              <button
                onClick={() => setShowPass((v) => !v)}
                style={styles.eyeBtn}
                type="button"
              >
                <EyeIcon open={showPass} />
              </button>
            }
          />

          {error && (
            <div style={styles.error}>
              <span>⚠</span> {error}
            </div>
          )}

          <button
            onClick={mode === "login" ? handleLogin : handleRegister}
            disabled={loading}
            style={{ ...styles.primaryBtn, opacity: loading ? 0.7 : 1 }}
          >
            {loading ? (
              <span style={styles.spinner} />
            ) : mode === "login" ? (
              "Se connecter →"
            ) : (
              "Créer mon compte →"
            )}
          </button>

          <div style={styles.divider}>
            <span style={styles.dividerLine} />
            <span style={styles.dividerText}>ou</span>
            <span style={styles.dividerLine} />
          </div>

          <button onClick={handleGuest} disabled={loading} style={styles.guestBtn}>
            👤 Continuer en tant qu'invité
          </button>
        </div>

        <p style={styles.switchText}>
          {mode === "login" ? "Pas encore de compte ? " : "Déjà un compte ? "}
          <button onClick={() => switchMode(mode === "login" ? "register" : "login")} style={styles.switchLink}>
            {mode === "login" ? "S'inscrire" : "Se connecter"}
          </button>
        </p>
      </div>
    </div>
  );
}

// ──── Styles ──────────────────────────────────────────────────────────────────
const styles = {
  page: {
    minHeight: "100vh",
    background: "#0d0d14",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontFamily: "'DM Sans', 'Segoe UI', sans-serif",
    position: "relative",
    overflow: "hidden",
  },
  blob1: {
    position: "absolute", width: 500, height: 500, borderRadius: "50%",
    background: "radial-gradient(circle, #6c47ff33 0%, transparent 70%)",
    top: -100, left: -100, pointerEvents: "none",
  },
  blob2: {
    position: "absolute", width: 400, height: 400, borderRadius: "50%",
    background: "radial-gradient(circle, #0ea5e933 0%, transparent 70%)",
    bottom: -80, right: -80, pointerEvents: "none",
  },
  blob3: {
    position: "absolute", width: 300, height: 300, borderRadius: "50%",
    background: "radial-gradient(circle, #f472b622 0%, transparent 70%)",
    top: "40%", right: "10%", pointerEvents: "none",
  },
  card: {
    background: "rgba(255,255,255,0.04)",
    backdropFilter: "blur(24px)",
    border: "1px solid rgba(255,255,255,0.08)",
    borderRadius: 24,
    padding: "44px 40px 36px",
    width: "100%",
    maxWidth: 420,
    boxShadow: "0 32px 80px rgba(0,0,0,0.5)",
    position: "relative",
    zIndex: 1,
  },
  logoWrap: { textAlign: "center", marginBottom: 24 },
  logoImg: {
    height: 60,
    width: "auto",
    filter: "drop-shadow(0 8px 16px rgba(108, 71, 255, 0.3))",
  },
  title: { color: "#fff", fontSize: 26, fontWeight: 700, margin: "0 0 4px", textAlign: "center", letterSpacing: "-0.5px" },
  subtitle: { color: "#9ca3af", fontSize: 14, textAlign: "center", margin: "0 0 24px" },
  tabs: {
    display: "flex", background: "rgba(255,255,255,0.06)", borderRadius: 12,
    padding: 4, marginBottom: 24, gap: 4,
  },
  tab: {
    flex: 1, padding: "9px 0", borderRadius: 9, border: "none",
    background: "transparent", color: "#9ca3af", fontSize: 14, fontWeight: 500,
    cursor: "pointer", transition: "all 0.2s",
  },
  tabActive: {
    background: "rgba(108,71,255,0.25)", color: "#a78bff",
    boxShadow: "inset 0 0 0 1px rgba(108,71,255,0.3)",
  },
  form: { display: "flex", flexDirection: "column", gap: 12 },
  inputWrap: {
    display: "flex", alignItems: "center",
    background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.1)",
    borderRadius: 12, padding: "0 14px", gap: 10, height: 50, transition: "border 0.2s",
  },
  inputIcon: { color: "#6b7280", flexShrink: 0, display: "flex" },
  input: {
    flex: 1, background: "transparent", border: "none", outline: "none",
    color: "#fff", fontSize: 14, fontFamily: "inherit",
  },
  inputRight: { display: "flex", alignItems: "center" },
  eyeBtn: { background: "none", border: "none", color: "#6b7280", cursor: "pointer", display: "flex", padding: 0 },
  error: {
    background: "#ef444418", border: "1px solid #ef444433",
    borderRadius: 10, padding: "10px 14px", color: "#f87171",
    fontSize: 13, display: "flex", gap: 8, alignItems: "center",
  },
  primaryBtn: {
    background: "linear-gradient(135deg, #6c47ff, #0ea5e9)",
    border: "none", borderRadius: 12, color: "#fff",
    fontSize: 15, fontWeight: 600, padding: "14px",
    cursor: "pointer", transition: "transform 0.15s, box-shadow 0.15s",
    boxShadow: "0 4px 20px #6c47ff44",
    display: "flex", alignItems: "center", justifyContent: "center", minHeight: 50,
    fontFamily: "inherit",
  },
  spinner: {
    width: 18, height: 18, border: "2px solid rgba(255,255,255,0.3)",
    borderTop: "2px solid #fff", borderRadius: "50%",
    animation: "spin 0.8s linear infinite",
    display: "inline-block",
  },
  divider: { display: "flex", alignItems: "center", gap: 12 },
  dividerLine: { flex: 1, height: 1, background: "rgba(255,255,255,0.08)" },
  dividerText: { color: "#6b7280", fontSize: 12 },
  guestBtn: {
    background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)",
    borderRadius: 12, color: "#d1d5db", fontSize: 14, fontWeight: 500,
    padding: "13px", cursor: "pointer", transition: "all 0.2s",
    fontFamily: "inherit",
  },
  switchText: { color: "#9ca3af", fontSize: 13, textAlign: "center", margin: "20px 0 0" },
  switchLink: { background: "none", border: "none", color: "#a78bff", cursor: "pointer", fontSize: 13, fontWeight: 600, padding: 0, fontFamily: "inherit" },

  // Dashboard
  dashWrap: {
    minHeight: "100vh", background: "#0d0d14",
    display: "flex", alignItems: "center", justifyContent: "center",
    fontFamily: "'DM Sans', 'Segoe UI', sans-serif",
  },
  dashCard: {
    background: "rgba(255,255,255,0.04)", backdropFilter: "blur(24px)",
    border: "1px solid rgba(255,255,255,0.08)", borderRadius: 24,
    padding: "48px 40px", maxWidth: 400, width: "100%",
    textAlign: "center", boxShadow: "0 32px 80px rgba(0,0,0,0.5)",
  },
  dashAvatar: {
    width: 72, height: 72, borderRadius: "50%",
    background: "linear-gradient(135deg, #6c47ff, #0ea5e9)",
    display: "flex", alignItems: "center", justifyContent: "center",
    fontSize: 30, color: "#fff", fontWeight: 700,
    margin: "0 auto 20px", boxShadow: "0 8px 32px #6c47ff44",
  },
  dashTitle: { color: "#fff", fontSize: 24, fontWeight: 700, margin: "0 0 10px", letterSpacing: "-0.5px" },
  dashSub: { color: "#9ca3af", fontSize: 14, lineHeight: 1.6, margin: "0 0 20px" },
  dashBadge: { marginBottom: 28 },
  badge: { display: "inline-block", padding: "6px 16px", borderRadius: 999, fontSize: 13, fontWeight: 600 },
  logoutBtn: {
    background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.1)",
    borderRadius: 12, color: "#9ca3af", fontSize: 14, padding: "12px 32px",
    cursor: "pointer", fontFamily: "inherit", fontWeight: 500,
  },
};
