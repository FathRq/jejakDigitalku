import { useState } from "react";
import { Button } from "../components/ui/Button";
import { Icon, Logo } from "../components/ui/Icon";
import { useAuth } from "../context/AuthContext";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function Field({ id, label, children }) {
  return (
    <label htmlFor={id} className="block">
      <span className="text-xs font-extrabold uppercase tracking-wider text-ink-soft">
        {label}
      </span>
      <div className="mt-1.5">{children}</div>
    </label>
  );
}

const INPUT_CLASS =
  "min-h-12 w-full rounded-2xl border border-line bg-canvas px-4 text-base font-semibold text-ink placeholder:font-medium placeholder:text-muted/70 focus:border-brand-500 focus:bg-white focus:outline-none";

/**
 * Login & registration screen (ported from main's UI-02/UI-01, restyled to
 * the branch's light theme). Shown by the auth gate when there is no active
 * Supabase session. On success the session appears and the app continues.
 */
export function Login({ mode, onSwitchMode, onBack }) {
  const { signIn, signUp } = useAuth();
  const isRegister = mode === "register";

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    if (busy) return;

    if (isRegister && !name.trim()) {
      setError("Nama wajib diisi");
      return;
    }
    if (!EMAIL_RE.test(email.trim())) {
      setError("Format email tidak valid");
      return;
    }
    if (!password) {
      setError("Kata sandi wajib diisi");
      return;
    }
    if (isRegister && password.length < 8) {
      setError("Kata sandi minimal 8 karakter");
      return;
    }

    setError("");
    setBusy(true);
    const err = isRegister
      ? await signUp(name.trim(), email.trim(), password)
      : await signIn(email.trim(), password);
    setBusy(false);
    if (err) setError(err);
    // On success the session appears; the auth gate switches the app over.
  }

  return (
    <div className="min-h-svh bg-[radial-gradient(circle_at_top,#ede9fe_0%,#f7f5fb_45%,#f7f5fb_100%)] px-4 py-10">
      <div className="mx-auto flex min-h-[calc(100svh-5rem)] max-w-md flex-col justify-center">
        <div className="rounded-[1.75rem] bg-white p-6 shadow-float sm:p-8">
          <div className="flex items-center gap-2.5">
            <Logo size={38} />
            <span className="text-lg font-extrabold tracking-tight text-ink">
              Jejak Digitalku
            </span>
          </div>

          <h1 className="mt-6 text-2xl font-extrabold tracking-tight text-ink">
            {isRegister ? "Daftar" : "Masuk"}
          </h1>
          <p className="mt-1 text-sm text-muted">
            {isRegister
              ? "Buat akun untuk mulai petualangan"
              : "Selamat datang kembali"}
          </p>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            {isRegister ? (
              <Field id="auth-name" label="Nama">
                <input
                  id="auth-name"
                  value={name}
                  onChange={(event) => {
                    setName(event.target.value);
                    setError("");
                  }}
                  placeholder="Nama kamu"
                  autoComplete="name"
                  className={INPUT_CLASS}
                />
              </Field>
            ) : null}

            <Field id="auth-email" label="Email">
              <input
                id="auth-email"
                type="email"
                value={email}
                onChange={(event) => {
                  setEmail(event.target.value);
                  setError("");
                }}
                placeholder="nama@contoh.com"
                autoComplete="email"
                className={INPUT_CLASS}
              />
            </Field>

            <Field id="auth-password" label="Kata sandi">
              <input
                id="auth-password"
                type="password"
                value={password}
                onChange={(event) => {
                  setPassword(event.target.value);
                  setError("");
                }}
                placeholder={isRegister ? "Minimal 8 karakter" : "Kata sandi kamu"}
                autoComplete={isRegister ? "new-password" : "current-password"}
                className={INPUT_CLASS}
              />
            </Field>

            {error ? (
              <p role="alert" className="text-sm font-semibold text-danger">
                {error}
              </p>
            ) : null}

            <Button type="submit" full size="lg" disabled={busy}>
              {busy
                ? isRegister
                  ? "Menyimpan…"
                  : "Memeriksa…"
                : isRegister
                  ? "Daftar"
                  : "Masuk"}
            </Button>
          </form>

          <div className="mt-4 rounded-2xl bg-brand-50 p-3">
            <p className="flex items-center gap-1.5 text-xs font-bold text-brand-800">
              <Icon name="shield" size={15} />
              Sesi tetap anonim
            </p>
            <p className="mt-1 text-xs leading-relaxed text-brand-900/70">
              Setelah masuk, mulai sesi dengan{" "}
              <strong className="text-brand-900">kode peserta</strong> dari
              gurumu. Nama asli tidak dipakai di dalam simulasi.
            </p>
          </div>

          <p className="mt-4 text-center text-sm text-muted">
            {isRegister ? "Sudah punya akun? " : "Belum punya akun? "}
            <button
              type="button"
              className="font-bold text-brand-700 hover:underline"
              onClick={() => onSwitchMode(isRegister ? "login" : "register")}
            >
              {isRegister ? "Masuk" : "Daftar"}
            </button>
          </p>

          <button
            type="button"
            onClick={onBack}
            className="mt-3 flex min-h-11 w-full items-center justify-center gap-1.5 rounded-2xl text-sm font-semibold text-muted transition hover:bg-black/5"
          >
            <Icon name="arrowLeft" size={16} />
            Kembali ke beranda
          </button>
        </div>
      </div>
    </div>
  );
}
