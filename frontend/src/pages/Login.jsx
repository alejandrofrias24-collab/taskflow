import { useEffect, useState } from "react";
import { login, register } from "../services/authService";
import "../styles/auth.css";

function LockMark() {
  return (
    <span className="auth-lock" aria-hidden="true">
      <svg viewBox="0 0 24 24" fill="none">
        <rect x="5" y="10" width="14" height="11" rx="3" />
        <path d="M8 10V7a4 4 0 0 1 8 0v3" />
        <path d="M12 14v3" />
      </svg>
    </span>
  );
}

export default function Login({ initialMode = "login" }) {
  const [mode, setMode] = useState(initialMode);
  const [nombre, setNombre] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => setMode(initialMode), [initialMode]);

  const changeMode = (nextMode) => {
    setMode(nextMode);
    setError("");
    setSuccess("");
  };

  const handleLogin = async (event) => {
    event.preventDefault();
    setError("");
    setSuccess("");
    setLoading(true);
    try {
      const data = await login({ email: email.trim(), password });
      if (!data?.token) throw new Error("La API no devolvió un token de acceso.");
      localStorage.setItem("token", data.token);
      window.location.assign("/");
    } catch (requestError) {
      setError(
        requestError.response?.data?.message || requestError.message ||
        "No se pudo iniciar sesión. Comprueba la conexión e inténtalo de nuevo."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (event) => {
    event.preventDefault();
    setError("");
    setSuccess("");
    setLoading(true);
    try {
      await register({ nombre: nombre.trim(), email: email.trim(), password });
      setPassword("");
      setSuccess("Tu cuenta se creó correctamente. Ya puedes iniciar sesión.");
      setMode("login");
    } catch (requestError) {
      setError(
        requestError.response?.data?.message || requestError.message ||
        "No se pudo crear la cuenta. Comprueba la conexión e inténtalo de nuevo."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="auth-page">
      <div className="auth-shell">
        <a className="auth-brand" href="/login" aria-label="TaskFlow, inicio">
          <span className="auth-brand__mark" aria-hidden="true">T</span>
          <span>TaskFlow</span>
        </a>
        <p className="auth-eyebrow">ORGANIZA TU TRABAJO, A TU MANERA</p>

        <section className="auth-stage" data-mode={mode} aria-label={mode === "login" ? "Iniciar sesión" : "Crear cuenta"}>
          <div className="auth-card__inner">
            <form className="auth-card__face auth-card__face--login" onSubmit={handleLogin} aria-label="Formulario de inicio de sesión">
              <LockMark />
              <h1>Te damos la bienvenida</h1>
              <p className="auth-subtitle">Inicia sesión para continuar con tus proyectos.</p>
              {success && <p className="auth-message auth-message--success" role="status">{success}</p>}
              {error && <p className="auth-message auth-message--error" role="alert">{error}</p>}

              <label className="auth-field">
                <span>Correo electrónico</span>
                <input type="email" name="email" placeholder="tu@correo.com" autoComplete="email" required value={email} onChange={(event) => setEmail(event.target.value)} />
              </label>
              <label className="auth-field">
                <span>Contraseña</span>
                <input type="password" name="password" placeholder="Tu contraseña" autoComplete="current-password" required value={password} onChange={(event) => setPassword(event.target.value)} />
              </label>
              <button className="auth-submit" type="submit" disabled={loading}>
                {loading ? "Iniciando sesión…" : "Iniciar sesión"}
              </button>
              <p className="auth-switch-copy">
                ¿Aún no tienes una cuenta?{" "}
                <button type="button" className="auth-text-button" onClick={() => changeMode("register")}>Crear cuenta</button>
              </p>
            </form>

            <form className="auth-card__face auth-card__face--register" onSubmit={handleRegister} aria-label="Formulario de registro">
              <LockMark />
              <h1>Empieza con TaskFlow</h1>
              <p className="auth-subtitle">Crea tu cuenta y pon tus ideas en marcha.</p>
              {error && <p className="auth-message auth-message--error" role="alert">{error}</p>}

              <label className="auth-field">
                <span>Nombre</span>
                <input type="text" name="nombre" placeholder="Tu nombre" autoComplete="name" required value={nombre} onChange={(event) => setNombre(event.target.value)} />
              </label>
              <label className="auth-field">
                <span>Correo electrónico</span>
                <input type="email" name="register-email" placeholder="tu@correo.com" autoComplete="email" required value={email} onChange={(event) => setEmail(event.target.value)} />
              </label>
              <label className="auth-field">
                <span>Contraseña</span>
                <input type="password" name="register-password" placeholder="Crea una contraseña" autoComplete="new-password" minLength={6} required value={password} onChange={(event) => setPassword(event.target.value)} />
              </label>
              <button className="auth-submit" type="submit" disabled={loading}>
                {loading ? "Creando cuenta…" : "Crear cuenta"}
              </button>
              <p className="auth-switch-copy">
                ¿Ya tienes una cuenta?{" "}
                <button type="button" className="auth-text-button" onClick={() => changeMode("login")}>Inicia sesión</button>
              </p>
            </form>
          </div>
        </section>
        <p className="auth-footer">Un espacio más claro para hacer avanzar tus proyectos.</p>
      </div>
    </main>
  );
}
