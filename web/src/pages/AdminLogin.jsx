import { useEffect, useState } from "react";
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

  useEffect(() => {
    if (cooldown <= 0) return undefined;
    const timer = window.setTimeout(() => setCooldown((value) => value - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [cooldown]);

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
      setError(err.message);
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
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-ink px-4 py-16 text-paper">
      <div className="w-full max-w-md">
        <a href="#beranda" className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.16em] text-paper/50 transition-colors hover:text-paper">
          <ArrowLeft className="h-3.5 w-3.5" /> Kembali ke DockKey
        </a>
        <div className="mt-6 rounded-[28px] border border-paper/10 bg-paper/[0.04] p-7 sm:p-9">
          <div className="flex items-center gap-3">
            <span className="grid h-11 w-11 place-items-center rounded-2xl bg-coral/15 text-coral">
              <ShieldCheck className="h-5 w-5" />
            </span>
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-coral">DockKey Admin</p>
              <h1 className="font-display text-2xl font-extrabold tracking-[-0.03em]">Masuk dashboard</h1>
            </div>
          </div>

          {step === "email" ? (
            <form onSubmit={sendOtp} className="mt-7 space-y-4">
              <label className="block">
                <span className="mb-1.5 block text-[12px] font-semibold text-paper/60">Email administrator</span>
                <span className="flex items-center gap-3 rounded-2xl border border-paper/15 bg-ink/40 px-4">
                  <Mail className="h-4 w-4 text-paper/40" />
                  <input
                    type="email"
                    required
                    autoComplete="email"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    placeholder="admin@contoh.com"
                    className="h-12 w-full bg-transparent text-[15px] outline-none placeholder:text-paper/25"
                  />
                </span>
              </label>
              <button type="submit" disabled={busy} className="btn w-full !border-coral !bg-coral !text-ink hover:!bg-coral/90 disabled:opacity-60">
                {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <KeyRound className="h-4 w-4" />}
                Kirim kode OTP
              </button>
            </form>
          ) : (
            <form onSubmit={verifyOtp} className="mt-7 space-y-4">
              <p className="text-[13px] leading-relaxed text-paper/60">
                Kode 6 digit dikirim ke <span className="font-semibold text-paper">{email}</span>. Kode berlaku beberapa menit.
              </p>
              <label className="block">
                <span className="mb-1.5 block text-[12px] font-semibold text-paper/60">Kode OTP</span>
                <input
                  inputMode="numeric"
                  pattern="[0-9]{6}"
                  maxLength={6}
                  required
                  autoComplete="one-time-code"
                  value={otp}
                  onChange={(event) => setOtp(event.target.value.replace(/\D/g, ""))}
                  placeholder="000000"
                  className="h-14 w-full rounded-2xl border border-paper/15 bg-ink/40 px-4 text-center font-mono text-2xl tracking-[0.4em] outline-none placeholder:text-paper/20 focus:border-coral"
                />
              </label>
              <button type="submit" disabled={busy || otp.length !== 6} className="btn w-full !border-coral !bg-coral !text-ink hover:!bg-coral/90 disabled:opacity-60">
                {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <ShieldCheck className="h-4 w-4" />}
                Masuk
              </button>
              <div className="flex items-center justify-between text-[12px] text-paper/50">
                <button type="button" onClick={() => { setStep("email"); setOtp(""); setNotice(""); }} className="hover:text-paper">
                  Ganti email
                </button>
                <button type="button" disabled={cooldown > 0 || busy} onClick={sendOtp} className="hover:text-paper disabled:opacity-40">
                  {cooldown > 0 ? `Kirim ulang (${cooldown}s)` : "Kirim ulang kode"}
                </button>
              </div>
            </form>
          )}

          {notice && !error && <p className="mt-4 text-[12px] leading-5 text-emerald-300" aria-live="polite">{notice}</p>}
          {error && <p className="mt-4 text-[12px] leading-5 text-red-300" aria-live="polite">{error}</p>}
        </div>
      </div>
    </div>
  );
}
