import { useEffect, useState } from "react";
import { ArrowLeft, CreditCard, Loader2, LogOut, Package, Plus, RefreshCw, ShieldCheck, Users } from "lucide-react";
import { api } from "../utils/api";

const MB = "\u00A0MB";

function formatDate(value) {
  if (!value) return "—";
  try {
    return new Date(value).toLocaleString("id-ID", { dateStyle: "medium", timeStyle: "short" });
  } catch {
    return value;
  }
}

function formatRupiah(value) {
  if (value == null) return "—";
  try {
    return new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(value);
  } catch {
    return `Rp${value}`;
  }
}

function formatMegabytes(bytes) {
  if (bytes == null) return "—";
  try {
    return `${new Intl.NumberFormat("id-ID", { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(bytes / 1_000_000)}${MB}`;
  } catch {
    return `${(bytes / 1_000_000).toFixed(2)}${MB}`;
  }
}

const paymentStatusLabel = {
  paid: "Lunas",
  pending: "Menunggu",
  failed: "Gagal",
  expired: "Kedaluwarsa",
  canceled: "Dibatalkan"
};

const paymentStatusTone = {
  paid: "bg-moss-deep text-paper",
  pending: "bg-coral-soft text-ink",
  failed: "bg-coral-deep text-paper",
  expired: "bg-ink/10 text-ink-soft",
  canceled: "bg-ink/10 text-ink-soft"
};

/**
 * The API client throws `ApiError` (with a backend message) for HTTP failures,
 * but a network failure surfaces as a bare browser `TypeError`.
 */
function humanError(error) {
  return error?.status ? error.message : "Tidak bisa terhubung ke server.";
}

/** Section card: content sits on a slightly deeper paper than the cream shell. */
function Panel({ icon, title, meta, action, loading, error, isEmpty, emptyText, children, footer }) {
  return (
    <section className="rounded-[28px] border border-ink/10 bg-paper-deep/50 p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-ink/10 pb-4">
        <h2 className="inline-flex items-center gap-2.5 font-display text-[15px] font-bold tracking-[-0.01em]">
          <span className="text-coral-deep" aria-hidden="true">
            {icon}
          </span>
          {title}
        </h2>
        <div className="flex flex-wrap items-center gap-3">
          {meta}
          {action}
        </div>
      </div>

      {error ? (
        <div className="py-6" role="alert">
          <p className="rounded-2xl bg-coral-soft px-4 py-3 text-[13px] leading-5 text-ink">{error}</p>
          <p className="mt-2 text-[13px] text-ink-soft">Periksa koneksi lalu coba muat ulang.</p>
        </div>
      ) : loading ? (
        <p className="py-6 text-[13px] text-ink-soft" role="status" aria-live="polite">
          Memuat…
        </p>
      ) : isEmpty ? (
        <p className="py-6 text-[13px] text-ink-soft">{emptyText}</p>
      ) : (
        children
      )}

      {footer ? <div className="mt-4 border-t border-ink/10 pt-4">{footer}</div> : null}
    </section>
  );
}

function RefreshButton({ onClick, disabled, label = "Muat ulang" }) {
  return (
    <button type="button" onClick={onClick} disabled={disabled} className="chip disabled:opacity-50">
      <RefreshCw className={`h-3.5 w-3.5 ${disabled ? "animate-spin" : ""}`} aria-hidden="true" />
      {label}
    </button>
  );
}

/** Kolom pemakaian harian, mengikuti daftar UsageKey di API. */
const USAGE_COLUMNS = [
  ["activation", "Aktivasi"],
  ["media", "Downloader"],
  ["removebg", "Hapus latar"],
  ["vectorize", "Vektor"],
  ["document", "Kompres"],
  ["preset", "Preset AM"]
];

/**
 * Admin dashboard: account summary and release history.
 * Access is enforced by the backend (`/api/v2/admin/*` requires admin role and
 * an allow-listed email); this page only renders what the API returns.
 */
export default function AdminDashboard({ user, onSignedOut }) {
  const [state, setState] = useState({ loading: true, error: "", items: [] });
  const [payments, setPayments] = useState({ loading: true, error: "", items: [], totals: null });
  const [users, setUsers] = useState({ loading: true, error: "", items: [], totals: null, period: "" });
  const [plans, setPlans] = useState([]);
  const [planDraft, setPlanDraft] = useState({});
  const [planBusy, setPlanBusy] = useState("");
  const [planNotice, setPlanNotice] = useState({ id: "", text: "", error: false });
  const [releaseOpen, setReleaseOpen] = useState(false);
  const [releaseBusy, setReleaseBusy] = useState(false);
  const [releaseMessage, setReleaseMessage] = useState({ text: "", error: false });
  const [releaseDraft, setReleaseDraft] = useState({
    version: "",
    build: "",
    fileName: "",
    bytes: "",
    sha256: "",
    minSdk: "28",
    notes: "",
    mandatory: false
  });
  const [releaseEdit, setReleaseEdit] = useState({ build: 0, notes: "", saving: false, message: "" });

  /** Menyunting catatan rilis yang sudah terbit (artefak APK tetap sama). */
  async function saveReleaseNotes(build) {
    setReleaseEdit((current) => ({ ...current, saving: true, message: "" }));
    try {
      await api.updateRelease({ build, notes: releaseEdit.notes.trim() || null });
      setReleaseEdit({ build: 0, notes: "", saving: false, message: "" });
      await load();
    } catch (error) {
      setReleaseEdit((current) => ({ ...current, saving: false, message: humanError(error) }));
    }
  }

  /**
   * Mendaftarkan rilis yang APK-nya sudah tersimpan di penyimpanan. Server
   * memeriksa ulang ukuran dan SHA-256 sebelum menerbitkan.
   */
  async function submitRelease(event) {
    event.preventDefault();
    setReleaseBusy(true);
    setReleaseMessage({ text: "", error: false });
    try {
      const meta = {
        platform: "android",
        version: releaseDraft.version.trim(),
        build: Number(releaseDraft.build),
        fileName: releaseDraft.fileName.trim(),
        bytes: Number(releaseDraft.bytes),
        sha256: releaseDraft.sha256.trim().toLowerCase(),
        minSdk: Number(releaseDraft.minSdk) || 28,
        notes: releaseDraft.notes.trim() || undefined,
        mandatory: releaseDraft.mandatory === true
      };
      await api.publishRelease(meta);
      setReleaseMessage({ text: `Rilis v${meta.version} build ${meta.build} terdaftar.`, error: false });
      setReleaseOpen(false);
      setReleaseDraft({ version: "", build: "", fileName: "", bytes: "", sha256: "", minSdk: "28", notes: "", mandatory: false });
      await load();
    } catch (error) {
      setReleaseMessage({ text: humanError(error), error: true });
    } finally {
      setReleaseBusy(false);
    }
  }

  async function loadPlans() {
    try {
      const body = await api.plans();
      setPlans(body?.data?.items ?? []);
    } catch {
      setPlans([]);
    }
  }

  /**
   * Pemberian paket manual: cadangan untuk transfer dan donasi selama akun
   * merchant DOKU belum aktif. Batas mengikuti katalog paket.
   */
  async function savePlan(item) {
    const planCode = planDraft[item.id] ?? item.planCode ?? "free";
    setPlanBusy(item.id);
    setPlanNotice({ id: item.id, text: "", error: false });
    try {
      const body = await api.adminSetUserPlan({ userId: item.id, planCode });
      const data = body?.data;
      setPlanNotice({
        id: item.id,
        text: data?.currentPeriodEnd
          ? `${data.planName} aktif sampai ${formatDate(data.currentPeriodEnd)}`
          : "Kembali ke paket Free",
        error: false
      });
      await loadUsers();
    } catch (error) {
      setPlanNotice({ id: item.id, text: humanError(error), error: true });
    } finally {
      setPlanBusy("");
    }
  }

  async function loadUsers() {
    setUsers((current) => ({ ...current, loading: true, error: "" }));
    try {
      const body = await api.adminUsers();
      setUsers({
        loading: false,
        error: "",
        items: body?.data?.items ?? [],
        totals: body?.data?.totals ?? null,
        period: body?.data?.period ?? ""
      });
    } catch (error) {
      setUsers({ loading: false, error: humanError(error), items: [], totals: null, period: "" });
    }
  }

  async function loadPayments() {
    setPayments((current) => ({ ...current, loading: true, error: "" }));
    try {
      const body = await api.adminPayments();
      setPayments({
        loading: false,
        error: "",
        items: body?.data?.items ?? [],
        totals: body?.data?.totals ?? null
      });
    } catch (error) {
      setPayments({ loading: false, error: humanError(error), items: [], totals: null });
    }
  }

  async function load() {
    setState((current) => ({ ...current, loading: true, error: "" }));
    try {
      const body = await api.releases();
      setState({ loading: false, error: "", items: body?.data?.items ?? [] });
    } catch (error) {
      setState({ loading: false, error: humanError(error), items: [] });
    }
  }

  useEffect(() => {
    load();
    loadPayments();
    loadUsers();
    loadPlans();
  }, []);

  async function signOut() {
    try {
      await api.signOut();
    } finally {
      onSignedOut();
    }
  }

  return (
    <div className="min-h-screen bg-shell px-3 py-4 sm:px-5 sm:py-6">
      <div className="mx-auto max-w-[1080px]">
        <header className="flex flex-wrap items-center justify-between gap-3">
          <a href="/" className="chip transition-colors hover:border-ink/40 hover:text-ink">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" /> DockKey
          </a>
          <div className="flex items-center gap-3">
            <span className="hidden text-[13px] text-ink-soft sm:inline">{user?.email}</span>
            <button type="button" onClick={signOut} className="chip">
              <LogOut className="h-4 w-4" aria-hidden="true" /> Keluar
            </button>
          </div>
        </header>

        <main className="mt-8 pb-10">
          <div className="flex items-center gap-3">
            <span className="grid h-11 w-11 place-items-center rounded-2xl bg-coral/20 text-coral-deep">
              <ShieldCheck className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h1 className="font-display text-2xl font-extrabold tracking-[-0.03em]">Dashboard admin</h1>
              <p className="text-[13px] text-ink-soft">Kelola rilis DockKey.</p>
            </div>
          </div>

          <div className="mt-7 space-y-6">
            <Panel
              icon={<Package className="h-4 w-4" />}
              title="Riwayat rilis"
              loading={state.loading}
              error={state.error}
              isEmpty={state.items.length === 0}
              emptyText="Belum ada rilis."
              action={
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setReleaseOpen((open) => !open)}
                    aria-expanded={releaseOpen}
                    aria-controls="form-rilis"
                    className="chip border-coral-deep/40 text-burgundy hover:border-coral-deep hover:bg-coral-soft"
                  >
                    {releaseOpen ? "Tutup" : "Daftarkan rilis"}
                  </button>
                  <RefreshButton onClick={load} disabled={state.loading} />
                </div>
              }
              footer={
                releaseOpen ? (
                <div className="space-y-4">
                  <p className="max-w-[70ch] text-[13px] leading-5 text-ink-soft">
                    Unggah APK ke penyimpanan lebih dulu, lalu daftarkan metadatanya. Ukuran dan SHA-256 diperiksa
                    ulang oleh server.
                  </p>
                  <form id="form-rilis" onSubmit={(event) => void submitRelease(event)} className="space-y-4">
                    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                      {[
                        { key: "version", label: "Versi", placeholder: "3.1.0", required: true },
                        { key: "build", label: "Build", placeholder: "25", required: true },
                        { key: "fileName", label: "Nama berkas", placeholder: "DockKey-v3.1.0-build25.apk", required: true },
                        { key: "bytes", label: "Ukuran (byte)", placeholder: "50141500", required: true },
                        { key: "sha256", label: "SHA-256", placeholder: "02fff97f…", required: true },
                        { key: "minSdk", label: "Min SDK", placeholder: "28" }
                      ].map((field) => (
                        <label key={field.key} className="block">
                          <span className="mb-1.5 block text-[12px] font-semibold text-ink-soft">{field.label}</span>
                          <input
                            value={releaseDraft[field.key]}
                            onChange={(event) => setReleaseDraft((current) => ({ ...current, [field.key]: event.target.value }))}
                            placeholder={field.placeholder}
                            required={field.required}
                            spellCheck={false}
                            className="h-11 w-full rounded-xl border border-ink/15 bg-paper px-3 font-mono text-[13px] text-ink placeholder:text-ink-soft/50 focus:border-coral"
                          />
                        </label>
                      ))}
                    </div>
                    <label className="block">
                      <span className="mb-1.5 block text-[12px] font-semibold text-ink-soft">Catatan rilis</span>
                      <textarea
                        value={releaseDraft.notes}
                        onChange={(event) => setReleaseDraft((current) => ({ ...current, notes: event.target.value }))}
                        rows={2}
                        placeholder="Perubahan pada rilis ini"
                        className="w-full rounded-xl border border-ink/15 bg-paper px-3 py-2 text-[13px] leading-5 text-ink placeholder:text-ink-soft/50 focus:border-coral"
                      />
                    </label>
                    <div className="flex flex-wrap items-center gap-4">
                      <label className="inline-flex items-center gap-2 text-[13px] text-ink-soft">
                        <input
                          type="checkbox"
                          checked={releaseDraft.mandatory}
                          onChange={(event) => setReleaseDraft((current) => ({ ...current, mandatory: event.target.checked }))}
                          className="h-4 w-4 accent-coral-deep"
                        />
                        Update wajib (tidak bisa ditutup pengguna)
                      </label>
                      <button type="submit" disabled={releaseBusy} aria-busy={releaseBusy} className="btn-primary disabled:opacity-60">
                        {releaseBusy ? (
                          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                        ) : (
                          <Plus className="h-4 w-4" aria-hidden="true" />
                        )}
                        {releaseBusy ? "Mendaftarkan…" : "Terbitkan rilis"}
                      </button>
                    </div>
                    {releaseMessage.text ? (
                      <p
                        role={releaseMessage.error ? "alert" : "status"}
                        className={`rounded-2xl px-4 py-3 text-[13px] leading-5 ${
                          releaseMessage.error ? "bg-coral-soft text-ink" : "bg-moss/15 text-ink"
                        }`}
                      >
                        {releaseMessage.text}
                      </p>
                    ) : null}
                  </form>
                </div>
                ) : null
              }
            >
              <ul className="divide-y divide-ink/10">
                {state.items.map((item) => (
                  <li key={item.id} className="flex flex-col gap-2 py-4 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between">
                    <div className="min-w-0">
                      <p className="font-display text-[14px] font-bold">
                        v{item.version}{" "}
                        <span className="font-mono text-[12px] font-medium text-ink-soft">build {item.build}</span>
                        {item.mandatory && (
                          <span className="ml-2 rounded-full bg-coral-soft px-2 py-0.5 text-[11px] font-bold text-burgundy">Wajib</span>
                        )}
                      </p>
                      <p className="mt-0.5 break-words text-[12px] text-ink-soft">
                        {item.fileName} · <span className="tabular-nums">{formatMegabytes(item.bytes)}</span> ·{" "}
                        <span className="tabular-nums">{formatDate(item.publishedAt)}</span>
                      </p>
                      {item.notes ? (
                        <p className="mt-2 max-w-[60ch] break-words text-[12px] leading-5 text-ink-soft">{item.notes}</p>
                      ) : null}
                    </div>
                    <div className="flex shrink-0 flex-col items-start gap-2 sm:items-end">
                      <code className="max-w-full truncate font-mono text-[11px] text-ink-soft">
                        {item.sha256 ? `${item.sha256.slice(0, 16)}…` : "—"}
                      </code>
                      {releaseEdit.build === item.build ? (
                        <div className="flex w-full flex-col gap-2 sm:w-[320px]">
                          <textarea
                            value={releaseEdit.notes}
                            onChange={(event) => setReleaseEdit((current) => ({ ...current, notes: event.target.value }))}
                            rows={2}
                            placeholder="Catatan rilis"
                            aria-label={`Catatan rilis v${item.version} build ${item.build}`}
                            className="w-full rounded-xl border border-ink/15 bg-paper px-3 py-2 text-[13px] leading-5 text-ink placeholder:text-ink-soft/50 focus:border-coral"
                          />
                          <div className="flex flex-wrap items-center gap-2">
                            <button
                              type="button"
                              disabled={releaseEdit.saving}
                              onClick={() => void saveReleaseNotes(item.build)}
                              className="chip border-coral-deep/40 px-3 py-1.5 text-[12px] text-burgundy hover:border-coral-deep hover:bg-coral-soft disabled:opacity-50"
                            >
                              {releaseEdit.saving ? "Menyimpan…" : "Simpan catatan"}
                            </button>
                            <button
                              type="button"
                              onClick={() => setReleaseEdit({ build: 0, notes: "", saving: false, message: "" })}
                              className="chip px-3 py-1.5 text-[12px]"
                            >
                              Batal
                            </button>
                            {releaseEdit.message ? (
                              <span className="text-[12px] text-coral-deep" role="alert">
                                {releaseEdit.message}
                              </span>
                            ) : null}
                          </div>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setReleaseEdit({ build: item.build, notes: item.notes ?? "", saving: false, message: "" })}
                          className="chip px-3 py-1.5 text-[12px]"
                        >
                          Ubah catatan
                        </button>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            </Panel>

            <Panel
              icon={<Users className="h-4 w-4" />}
              title="Pengguna & penggunaan hari ini"
              loading={users.loading}
              error={users.error}
              isEmpty={users.items.length === 0}
              emptyText="Belum ada pengguna."
              action={<RefreshButton onClick={loadUsers} disabled={users.loading} />}
              meta={
                users.totals && (
                  <span className="text-[12px] text-ink-soft">
                    <span className="tabular-nums">{users.totals.totalUsers}</span> pengguna ·{" "}
                    <span className="tabular-nums">{users.totals.admins}</span> admin
                    {users.period ? ` · ${users.period}` : ""}
                  </span>
                )
              }
            >
              <div className="-mx-5 overflow-x-auto px-5 sm:-mx-6 sm:px-6">
                <table className="w-full min-w-[980px] text-left text-[12px]">
                  <caption className="sr-only">Daftar pengguna dan pemakaian hari ini</caption>
                  <thead className="text-[12px] text-ink-soft">
                    <tr className="border-b border-ink/10">
                      <th scope="col" className="py-3 pr-4 font-semibold">
                        Pengguna
                      </th>
                      <th scope="col" className="py-3 pr-4 font-semibold">
                        Paket
                      </th>
                      {USAGE_COLUMNS.map(([, heading]) => (
                        <th key={heading} scope="col" className="py-3 pr-4 text-right font-semibold">
                          {heading}
                        </th>
                      ))}
                      <th scope="col" className="py-3 font-semibold">
                        Terdaftar
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-ink/10">
                    {users.items.map((item) => (
                      <tr key={item.id}>
                        <td className="py-3 pr-4">
                          <p className="font-semibold text-ink">{item.name || item.email}</p>
                          {item.name && (
                            <p className="break-all text-[11px] text-ink-soft">
                              {item.email}
                              {item.role === "admin" ? " · admin" : ""}
                            </p>
                          )}
                          {!item.name && item.role === "admin" && <p className="text-[11px] text-ink-soft">admin</p>}
                        </td>
                        <td className="whitespace-nowrap py-3 pr-4">
                          <div className="flex flex-col gap-1.5">
                            <div className="flex items-center gap-2">
                              <select
                                value={planDraft[item.id] ?? item.planCode ?? "free"}
                                onChange={(event) => setPlanDraft((current) => ({ ...current, [item.id]: event.target.value }))}
                                aria-label={`Paket untuk ${item.email}`}
                                className="rounded-lg border border-ink/15 bg-paper px-2 py-1 text-[12px] font-semibold text-ink focus:border-coral"
                              >
                                {(plans.length ? plans : [{ code: "free", name: "Free" }]).map((plan) => (
                                  <option key={plan.code} value={plan.code}>
                                    {plan.name}
                                  </option>
                                ))}
                              </select>
                              <button
                                type="button"
                                onClick={() => void savePlan(item)}
                                disabled={planBusy === item.id}
                                aria-busy={planBusy === item.id}
                                className="chip border-coral-deep/40 px-2.5 py-1 text-[12px] text-burgundy hover:border-coral-deep hover:bg-coral-soft disabled:opacity-50"
                              >
                                {planBusy === item.id ? "…" : "Simpan"}
                              </button>
                            </div>
                            {planNotice.id === item.id && planNotice.text ? (
                              <span
                                role={planNotice.error ? "alert" : "status"}
                                className={`text-[11px] ${planNotice.error ? "text-coral-deep" : "text-moss-deep"}`}
                              >
                                {planNotice.text}
                              </span>
                            ) : (
                              <span className="text-[11px] text-ink-soft">
                                {item.planCode === "free" ? "Tanpa langganan aktif" : `Aktif: ${item.planName}`}
                              </span>
                            )}
                          </div>
                        </td>
                        {USAGE_COLUMNS.map(([key]) => (
                          <td key={key} className="py-3 pr-4 text-right font-mono text-[12px] tabular-nums text-ink">
                            {item.usage?.[key] ?? 0}
                          </td>
                        ))}
                        <td className="whitespace-nowrap py-3 text-ink-soft tabular-nums">{formatDate(item.createdAt)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="mt-3 text-[11px] text-ink-soft md:hidden">Geser tabel ke samping untuk melihat kolom lainnya.</p>
            </Panel>

            <Panel
              icon={<CreditCard className="h-4 w-4" />}
              title="Riwayat pembayaran"
              loading={payments.loading}
              error={payments.error}
              isEmpty={payments.items.length === 0}
              emptyText="Belum ada pembayaran."
              action={<RefreshButton onClick={loadPayments} disabled={payments.loading} />}
              meta={
                payments.totals && (
                  <span className="text-[12px] text-ink-soft">
                    <span className="tabular-nums">{payments.totals.paidCount}</span> lunas ·{" "}
                    <span className="tabular-nums">{formatRupiah(payments.totals.paidIdr)}</span> ·{" "}
                    <span className="tabular-nums">{payments.totals.pendingCount}</span> menunggu
                  </span>
                )
              }
            >
              <div className="-mx-5 overflow-x-auto px-5 sm:-mx-6 sm:px-6">
                <table className="w-full min-w-[620px] text-left text-[12px]">
                  <caption className="sr-only">Riwayat pembayaran</caption>
                  <thead className="text-[12px] text-ink-soft">
                    <tr className="border-b border-ink/10">
                      <th scope="col" className="py-3 pr-4 font-semibold">
                        Pengguna
                      </th>
                      <th scope="col" className="py-3 pr-4 font-semibold">
                        Paket
                      </th>
                      <th scope="col" className="py-3 pr-4 text-right font-semibold">
                        Jumlah
                      </th>
                      <th scope="col" className="py-3 pr-4 font-semibold">
                        Status
                      </th>
                      <th scope="col" className="py-3 font-semibold">
                        Tanggal
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-ink/10">
                    {payments.items.map((payment) => (
                      <tr key={payment.id}>
                        <td className="py-3 pr-4">
                          <p className="font-semibold text-ink">{payment.email ?? "—"}</p>
                          <p className="break-all text-[11px] text-ink-soft">{payment.providerRef}</p>
                        </td>
                        <td className="py-3 pr-4 text-ink">{payment.planName ?? payment.planCode ?? "—"}</td>
                        <td className="py-3 pr-4 text-right font-semibold tabular-nums">{formatRupiah(payment.amountIdr)}</td>
                        <td className="py-3 pr-4">
                          <span
                            className={`whitespace-nowrap rounded-full px-2 py-0.5 text-[11px] font-bold ${
                              paymentStatusTone[payment.status] ?? "bg-ink/10 text-ink-soft"
                            }`}
                          >
                            {paymentStatusLabel[payment.status] ?? payment.status}
                          </span>
                        </td>
                        <td className="whitespace-nowrap py-3 text-ink-soft tabular-nums">
                          {formatDate(payment.paidAt ?? payment.createdAt)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="mt-3 text-[11px] text-ink-soft md:hidden">Geser tabel ke samping untuk melihat kolom lainnya.</p>
            </Panel>
          </div>
        </main>
      </div>
    </div>
  );
}
