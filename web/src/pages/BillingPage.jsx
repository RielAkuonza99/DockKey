import { useEffect, useState } from "react";
import { ArrowLeft, Check, CreditCard, Loader2, Mail, Receipt, ShieldCheck, Sparkles } from "lucide-react";
import { api } from "../utils/api";

const COOLDOWN_SECONDS = 60;

function formatRupiah(value) {
  if (value == null) return "—";
  try {
    return new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(value);
  } catch {
    return `Rp${value}`;
  }
}

function formatDate(value) {
  if (!value) return "—";
  try {
    return new Date(value).toLocaleString("id-ID", { dateStyle: "medium", timeStyle: "short" });
  } catch {
    return value;
  }
}

const statusStyle = {
  paid: "bg-emerald-400/15 text-emerald-300",
  pending: "bg-amber-400/15 text-amber-300",
  failed: "bg-red-400/15 text-red-300",
  expired: "bg-paper/10 text-paper/50",
  canceled: "bg-paper/10 text-paper/50"
};

const statusLabel = {
  paid: "Lunas",
  pending: "Menunggu",
  failed: "Gagal",
  expired: "Kedaluwarsa",
  canceled: "Dibatalkan"
};

function LoginForm({ onSignedIn }) {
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
      await api.requestLoginOtp(email.trim().toLowerCase());
      setStep("otp");
      setCooldown(COOLDOWN_SECONDS);
      setNotice("Kode masuk sudah dikirim. Periksa email dan folder spam.");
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
      if (!session?.user) throw new Error("Sesi tidak terbentuk. Coba lagi.");
      onSignedIn(session.user);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto max-w-md rounded-[28px] border border-paper/10 bg-paper/[0.04] p-7 text-paper sm:p-9">
      <div className="flex items-center gap-3">
        <span className="grid h-11 w-11 place-items-center rounded-2xl bg-coral/15 text-coral">
          <ShieldCheck className="h-5 w-5" />
        </span>
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-coral">Akun DockKey</p>
          <h1 className="font-display text-2xl font-extrabold tracking-[-0.03em]">Masuk untuk berlangganan</h1>
        </div>
      </div>

      {step === "email" ? (
        <form onSubmit={sendOtp} className="mt-7 space-y-4">
          <label className="block">
            <span className="mb-1.5 block text-[12px] font-semibold text-paper/60">Email</span>
            <span className="flex items-center gap-3 rounded-2xl border border-paper/15 bg-ink/40 px-4">
              <Mail className="h-4 w-4 text-paper/40" />
              <input
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="kamu@contoh.com"
                className="h-12 w-full bg-transparent text-[15px] outline-none placeholder:text-paper/25"
              />
            </span>
          </label>
          <button type="submit" disabled={busy} className="btn w-full !border-coral !bg-coral !text-ink hover:!bg-coral/90 disabled:opacity-60">
            {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
            Kirim kode masuk
          </button>
        </form>
      ) : (
        <form onSubmit={verifyOtp} className="mt-7 space-y-4">
          <p className="text-[13px] leading-relaxed text-paper/60">
            Kode 6 digit dikirim ke <span className="font-semibold text-paper">{email}</span>.
          </p>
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

      {notice && !error && <p className="mt-4 text-[12px] leading-5 text-emerald-300">{notice}</p>}
      {error && <p className="mt-4 text-[12px] leading-5 text-red-300">{error}</p>}
    </div>
  );
}

export default function BillingPage() {
  const [session, setSession] = useState({ loading: true, user: null });
  const [plans, setPlans] = useState([]);
  const [account, setAccount] = useState({ loading: false, subscription: null, payments: [] });
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busyPlan, setBusyPlan] = useState("");

  useEffect(() => {
    let active = true;
    api
      .session()
      .then((body) => active && setSession({ loading: false, user: body?.user ?? null }))
      .catch(() => active && setSession({ loading: false, user: null }));

    api
      .plans()
      .then((body) => active && setPlans(body?.data?.items ?? []))
      .catch(() => active && setPlans([]));

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!session.user) return undefined;
    let active = true;
    setAccount((current) => ({ ...current, loading: true }));
    Promise.all([api.mySubscription(), api.myPayments()])
      .then(([subscription, payments]) => {
        if (!active) return;
        setAccount({
          loading: false,
          subscription: subscription?.data?.subscription ?? null,
          payments: payments?.data?.items ?? subscription?.data?.payments ?? []
        });
      })
      .catch((err) => {
        if (!active) return;
        setAccount({ loading: false, subscription: null, payments: [] });
        setError(err.message);
      });
    return () => {
      active = false;
    };
  }, [session.user]);

  async function checkout(plan) {
    setError("");
    setNotice("");
    setBusyPlan(plan.code);
    try {
      const body = await api.checkout(plan.code);
      const url = body?.data?.paymentUrl;
      if (!url) throw new Error("Tautan pembayaran tidak tersedia.");
      window.location.href = url;
    } catch (err) {
      if (err.code === "PAYMENTS_DISABLED") {
        setNotice("Pembayaran sedang disiapkan. Pendaftaran DOKU belum selesai, jadi transaksi belum dapat diproses.");
      } else {
        setError(err.message);
      }
    } finally {
      setBusyPlan("");
    }
  }

  const paidPlanCodes = new Set(
    account.subscription && ["active", "paid"].includes(account.subscription.status)
      ? [account.subscription.planCode]
      : []
  );

  return (
    <div className="min-h-screen bg-ink text-paper">
      <header className="border-b border-paper/10">
        <div className="container-x flex h-16 items-center justify-between">
          <a href="#beranda" className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.16em] text-paper/50 transition-colors hover:text-paper">
            <ArrowLeft className="h-3.5 w-3.5" /> Kembali ke DockKey
          </a>
          {session.user && (
            <div className="flex items-center gap-3">
              <span className="hidden text-[12px] text-paper/50 sm:inline">{session.user.email}</span>
              <button
                type="button"
                onClick={async () => {
                  try { await api.signOut(); } catch (err) { /* ignore */ }
                  setSession({ loading: false, user: null });
                  setAccount({ loading: false, subscription: null, payments: [] });
                }}
                className="rounded-xl border border-paper/15 px-3 py-2 text-[12px] font-semibold hover:border-paper/40"
              >
                Keluar
              </button>
            </div>
          )}
        </div>
      </header>

      <main className="container-x py-10">
        {session.loading ? (
          <div className="grid place-items-center py-24">
            <Loader2 className="h-6 w-6 animate-spin text-coral" />
          </div>
        ) : !session.user ? (
          <>
            <div className="mx-auto max-w-2xl text-center">
              <p className="text-[13px] font-bold text-coral">Langganan DockKey</p>
              <h1 className="mt-3 font-display text-[clamp(2rem,5vw,3rem)] font-extrabold leading-tight tracking-[-0.035em]">
                Satu akun, semua tool.
              </h1>
              <p className="mx-auto mt-4 max-w-lg text-[14px] leading-relaxed text-paper/60">
                Masuk dengan email untuk melihat paket, riwayat pembayaran, dan status langgananmu. Tanpa password — cukup kode sekali pakai.
              </p>
            </div>
            <div className="mt-8">
              <LoginForm onSignedIn={(user) => setSession({ loading: false, user })} />
            </div>
          </>
        ) : (
          <>
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="text-[13px] font-bold text-coral">Langganan DockKey</p>
                <h1 className="mt-2 font-display text-[clamp(1.8rem,4vw,2.6rem)] font-extrabold tracking-[-0.035em]">
                  Paket & riwayat pembayaran
                </h1>
              </div>
              <div className="rounded-2xl border border-paper/10 bg-paper/[0.04] px-4 py-3 text-[12px] text-paper/60">
                Status saat ini:{" "}
                <span className="font-semibold text-paper">
                  {account.subscription ? `${account.subscription.planName} · ${statusLabel[account.subscription.status] ?? account.subscription.status}` : "Belum berlangganan"}
                </span>
              </div>
            </div>

            {notice && <div className="mt-6 rounded-2xl border border-amber-400/30 bg-amber-400/10 px-4 py-3 text-[13px] text-amber-200">{notice}</div>}
            {error && <div className="mt-6 rounded-2xl border border-red-400/30 bg-red-400/10 px-4 py-3 text-[13px] text-red-200">{error}</div>}

            <section className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {plans.length === 0 ? (
                <div className="rounded-[24px] border border-paper/10 bg-paper/[0.04] p-6 text-[13px] text-paper/50">
                  Katalog paket belum tersedia. Coba muat ulang halaman ini.
                </div>
              ) : (
                plans.map((plan) => {
                  const isFree = plan.priceIdr === 0;
                  const active = paidPlanCodes.has(plan.code);
                  return (
                    <div key={plan.code} className="flex flex-col rounded-[24px] border border-paper/10 bg-paper/[0.04] p-6">
                      <p className="font-display text-lg font-bold">{plan.name}</p>
                      <p className="mt-2 font-display text-3xl font-extrabold tracking-[-0.03em]">
                        {isFree ? "Gratis" : formatRupiah(plan.priceIdr)}
                        {!isFree && <span className="ml-1 text-[12px] font-semibold text-paper/40">/{plan.interval === "month" ? "bulan" : plan.interval}</span>}
                      </p>
                      <ul className="mt-4 flex-1 space-y-2 text-[13px] text-paper/65">
                        {(Array.isArray(plan.features) ? plan.features : []).slice(0, 6).map((feature) => (
                          <li key={feature} className="flex items-start gap-2">
                            <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-coral" /> {feature}
                          </li>
                        ))}
                      </ul>
                      <button
                        type="button"
                        disabled={isFree || active || busyPlan === plan.code}
                        onClick={() => checkout(plan)}
                        className="btn mt-6 w-full !border-coral !bg-coral !text-ink hover:!bg-coral/90 disabled:opacity-40"
                      >
                        {busyPlan === plan.code ? <Loader2 className="h-4 w-4 animate-spin" /> : <CreditCard className="h-4 w-4" />}
                        {active ? "Paket aktif" : isFree ? "Termasuk" : "Pilih paket"}
                      </button>
                    </div>
                  );
                })
              )}
            </section>

            <section className="mt-10 rounded-[24px] border border-paper/10 bg-paper/[0.04]">
              <div className="flex items-center gap-2 border-b border-paper/10 px-5 py-4">
                <Receipt className="h-4 w-4 text-coral" />
                <h2 className="font-display text-[15px] font-bold">Riwayat pembayaran</h2>
              </div>
              {account.loading ? (
                <p className="px-5 py-6 text-[13px] text-paper/50">Memuat…</p>
              ) : account.payments.length === 0 ? (
                <p className="px-5 py-6 text-[13px] text-paper/50">Belum ada pembayaran.</p>
              ) : (
                <ul className="divide-y divide-paper/10">
                  {account.payments.map((payment) => (
                    <li key={payment.id} className="flex flex-col gap-2 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
                      <div>
                        <p className="text-[14px] font-semibold">
                          {payment.planName ?? payment.planCode ?? "Langganan DockKey"}
                          <span className={`ml-2 rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide ${statusStyle[payment.status] ?? "bg-paper/10 text-paper/50"}`}>
                            {statusLabel[payment.status] ?? payment.status}
                          </span>
                        </p>
                        <p className="mt-0.5 text-[12px] text-paper/45">{formatDate(payment.paidAt ?? payment.createdAt)} · {payment.providerRef}</p>
                      </div>
                      <span className="font-display text-[14px] font-bold">{formatRupiah(payment.amountIdr)}</span>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </>
        )}
      </main>
    </div>
  );
}
