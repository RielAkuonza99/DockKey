import { useEffect, useState } from "react";
import { ArrowLeft, CreditCard, LogOut, Package, RefreshCw, ShieldCheck, Users } from "lucide-react";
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
  paid: "bg-moss/15 text-moss-deep",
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
function Panel({ icon, title, meta, action, loading, error, isEmpty, emptyText, children }) {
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

const usageKeys = ["activation", "media", "removebg", "vectorize"];
const usageHeadings = ["Aktivasi", "Downloader", "Hapus latar", "Vektor"];

/**
 * Admin dashboard: account summary and release history.
 * Access is enforced by the backend (`/api/v2/admin/*` requires admin role and
 * an allow-listed email); this page only renders what the API returns.
 */
export default function AdminDashboard({ user, onSignedOut }) {
  const [state, setState] = useState({ loading: true, error: "", items: [] });
  const [payments, setPayments] = useState({ loading: true, error: "", items: [], totals: null });
  const [users, setUsers] = useState({ loading: true, error: "", items: [], totals: null, period: "" });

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
              action={<RefreshButton onClick={load} disabled={state.loading} />}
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
                    </div>
                    <code className="shrink-0 truncate font-mono text-[11px] text-ink-soft">
                      {item.sha256 ? `${item.sha256.slice(0, 16)}…` : "—"}
                    </code>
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
                <table className="w-full min-w-[720px] text-left text-[12px]">
                  <caption className="sr-only">Daftar pengguna dan pemakaian hari ini</caption>
                  <thead className="text-[12px] text-ink-soft">
                    <tr className="border-b border-ink/10">
                      <th scope="col" className="py-3 pr-4 font-semibold">
                        Pengguna
                      </th>
                      <th scope="col" className="py-3 pr-4 font-semibold">
                        Paket
                      </th>
                      {usageHeadings.map((heading) => (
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
                        <td className="py-3 pr-4">
                          <span className="whitespace-nowrap rounded-full bg-ink/10 px-2 py-0.5 text-[11px] font-bold text-ink">
                            {item.planName ?? item.planCode ?? "Free"}
                          </span>
                        </td>
                        {usageKeys.map((key) => (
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
