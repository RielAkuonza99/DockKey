import { useEffect, useRef, useState } from "react";
import { ArrowLeft, KeyRound, Loader2, Mail, ShieldCheck } from "lucide-react";
import { api } from "../utils/api";

const COOLDOWN_SECONDS = 60;

/**
 * Admin sign-in: email -> 6-digit OTP sent via Resend -> session.
 * The backend accepts OTP requests only for allow-listed admin emails.
 */
export default function AdminLogin({ onSignedIn }) {
  const [step, setStep] = useState("email");
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [cooldown, setCooldown] = useState(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const errorRef = useRef(null);

  useEffect(() => {
    if (cooldown <= 0) return undefined;
    const timer = window.setTimeout(() => setCooldown((value) => value - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [cooldown]);

  function showError(message) {
    setError(message);
    // Fokuskan pesan kesalahan supaya pembaca layar dan pengguna keyboard mengikutinya.
    window.requestAnimationFrame(() => errorRef.current?.focus());
  }

  async function sendOtp(event) {
    event?.preventDefault();
    setError("");
    setBusy(true);
    try {
      await api.requestOtp(email.trim().toLowerCase());
      setStep("otp");
      setCooldown(COOLDOWN_SECONDS);
      setNotice("Jika email terdaftar sebagai admin, kode masuk sudah dikirim.");
    } catch (err) {
      showError(err?.status ? err.message : "Tidak bisa terhubung ke server. Periksa lalu coba lagi.");
    } finally {
      setBusy(false);
    }
  }

  async function verifyOtp(event) {
    event.preventDefault();
    setError("");
    setBusy(true);
    try {
      await api.signIn(email.trim().toLowerCase(), otp.trim());
      const session = await api.session();
      onSignedIn(session?.user ?? null);
    } catch (err) {
      showError(err?.status ? err.message : "Tidak bisa terhubung ke server. Periksa lalu coba lagi.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-col justify-center bg-shell px-3 py-6 sm:px-5">
      <div className="shell mx-auto max-w-[560px] px-5 py-8 sm:px-9 sm:py-11">
        <a href="/" className="chip transition-colors hover:border-ink/40 hover:text-ink">
          <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Kembali ke DockKey
        </a>

        <div className="mt-8 flex items-center gap-3">
          <span className="grid h-11 w-11 place-items-center rounded-2xl bg-coral/20 text-coral-deep">
            <ShieldCheck className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <p className="text-[13px] font-semibold text-ink-soft">DockKey Admin</p>
            <h1 className="font-display text-2xl font-extrabold tracking-[-0.03em]">Masuk dashboard</h1>
          </div>
        </div>

        {step === "email" ? (
          <form onSubmit={sendOtp} className="mt-8 space-y-4">
            <label className="block">
              <span className="mb-1.5 block text-[13px] font-semibold text-ink-soft">Email administrator</span>
              <span className="flex items-center gap-3 rounded-2xl border border-ink/15 bg-paper px-4 transition-colors focus-within:border-coral">
                <Mail className="h-4 w-4 text-ink-soft" aria-hidden="true" />
                <input
                  type="email"
                  name="email"
                  required
                  autoComplete="email"
                  spellCheck={false}
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="admin@contoh.com"
                  className="h-12 w-full bg-transparent text-[15px] text-ink placeholder:text-ink-soft/60"
                />
              </span>
            </label>
            <button type="submit" disabled={busy} aria-busy={busy} className="btn-primary w-full disabled:opacity-60">
              {busy ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <KeyRound className="h-4 w-4" aria-hidden="true" />}
              Kirim kode OTP
            </button>
          </form>
        ) : (
          <form onSubmit={verifyOtp} className="mt-8 space-y-4">
            <p className="rounded-2xl bg-paper-deep/70 px-4 py-3 text-[14px] leading-6 text-ink-soft">
              Kode 6 digit dikirim ke <span className="font-semibold text-ink">{email}</span>. Kode berlaku beberapa menit.
            </p>
            <label className="block">
              <span className="mb-1.5 block text-[13px] font-semibold text-ink-soft">Kode OTP</span>
              <input
                inputMode="numeric"
                pattern="[0-9]{6}"
                maxLength={6}
                required
                name="otp"
                autoComplete="one-time-code"
                spellCheck={false}
                value={otp}
                onChange={(event) => setOtp(event.target.value.replace(/\D/g, ""))}
                placeholder="000000"
                className="h-14 w-full rounded-2xl border border-ink/15 bg-paper px-4 text-center font-mono text-2xl tracking-[0.4em] text-ink placeholder:text-ink-soft/40 focus:border-coral"
              />
            </label>
            <button
              type="submit"
              disabled={busy || otp.length !== 6}
              aria-busy={busy}
              className="btn-primary w-full disabled:opacity-60"
            >
              {busy ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <ShieldCheck className="h-4 w-4" aria-hidden="true" />}
              Masuk
            </button>
            <div className="flex flex-wrap items-center justify-between gap-3 text-[13px] text-ink-soft">
              <button
                type="button"
                onClick={() => {
                  setStep("email");
                  setOtp("");
                  setNotice("");
                  setError("");
                }}
                className="link"
              >
                Ganti email
              </button>
              <button type="button" disabled={cooldown > 0 || busy} onClick={sendOtp} className="link disabled:no-underline disabled:opacity-50">
                {cooldown > 0 ? `Kirim ulang (${cooldown}s)` : "Kirim ulang kode"}
              </button>
            </div>
          </form>
        )}

        {notice && !error && (
          <p className="mt-5 rounded-2xl bg-moss/10 px-4 py-3 text-[13px] leading-5 text-ink" aria-live="polite">
            {notice}
          </p>
        )}
        {error && (
          <p
            ref={errorRef}
            tabIndex={-1}
            className="mt-5 rounded-2xl bg-coral-soft px-4 py-3 text-[13px] leading-5 text-ink outline-none"
            role="alert"
          >
            {error}
          </p>
        )}
      </div>
    </div>
  );
}
