import { useEffect, useState } from "react";
import { ArrowLeft, CreditCard, LogOut, Package, RefreshCw, ShieldCheck, Users } from "lucide-react";
import { api } from "../utils/api";

function formatDate(value) {
  if (!value) return "—";
  try {
    return new Date(value).toLocaleString("id-ID", { dateStyle: "medium", timeStyle: "short" });
  } catch {
    return value;
  }
}

/**
 * Admin dashboard: account summary and release history.
 * Access is enforced by the backend (`/api/v2/admin/*` requires admin role and
 * an allow-listed email); this page only renders what the API returns.
 */
function formatRupiah(value) {
  if (value == null) return "—";
  try {
    return new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(value);
  } catch {
    return `Rp${value}`;
  }
}

const paymentStatusLabel = {
  paid: "Lunas",
  pending: "Menunggu",
  failed: "Gagal",
  expired: "Kedaluwarsa",
  canceled: "Dibatalkan"
};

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
      setUsers({ loading: false, error: error.message, items: [], totals: null, period: "" });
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
      setPayments({ loading: false, error: error.message, items: [], totals: null });
    }
  }

  async function load() {
    setState((current) => ({ ...current, loading: true, error: "" }));
    try {
      const body = await api.releases();
      setState({ loading: false, error: "", items: body?.data?.items ?? [] });
    } catch (error) {
      setState({ loading: false, error: error.message, items: [] });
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
    <div className="min-h-screen bg-ink text-paper">
      <header className="border-b border-paper/10">
        <div className="container-x flex h-16 items-center justify-between">
          <a href="#beranda" className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.16em] text-paper/50 transition-colors hover:text-paper">
            <ArrowLeft className="h-3.5 w-3.5" /> DockKey
          </a>
          <div className="flex items-center gap-3">
            <span className="hidden text-[12px] text-paper/50 sm:inline">{user?.email}</span>
            <button type="button" onClick={signOut} className="inline-flex items-center gap-2 rounded-xl border border-paper/15 px-3 py-2 text-[12px] font-semibold hover:border-paper/40">
              <LogOut className="h-3.5 w-3.5" /> Keluar
            </button>
          </div>
        </div>
      </header>

      <main className="container-x py-10">
        <div className="flex items-center gap-3">
          <span className="grid h-11 w-11 place-items-center rounded-2xl bg-coral/15 text-coral">
            <ShieldCheck className="h-5 w-5" />
          </span>
          <div>
            <h1 className="font-display text-2xl font-extrabold tracking-[-0.03em]">Dashboard admin</h1>
            <p className="text-[13px] text-paper/50">Kelola rilis DockKey.</p>
          </div>
        </div>

        <section className="mt-8 rounded-[24px] border border-paper/10 bg-paper/[0.04]">
          <div className="flex items-center justify-between border-b border-paper/10 px-5 py-4">
            <h2 className="inline-flex items-center gap-2 font-display text-[15px] font-bold">
              <Package className="h-4 w-4 text-coral" /> Riwayat rilis
            </h2>
            <button type="button" onClick={load} disabled={state.loading} className="inline-flex items-center gap-2 rounded-xl border border-paper/15 px-3 py-1.5 text-[11px] font-semibold hover:border-paper/40 disabled:opacity-50">
              <RefreshCw className={`h-3 w-3 ${state.loading ? "animate-spin" : ""}`} /> Muat ulang
            </button>
          </div>
          {state.error ? (
            <p className="px-5 py-6 text-[13px] text-red-300">{state.error}</p>
          ) : state.loading ? (
            <p className="px-5 py-6 text-[13px] text-paper/50">Memuat…</p>
          ) : state.items.length === 0 ? (
            <p className="px-5 py-6 text-[13px] text-paper/50">Belum ada rilis.</p>
          ) : (
            <ul className="divide-y divide-paper/10">
              {state.items.map((item) => (
                <li key={item.id} className="flex flex-col gap-2 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="font-display text-[14px] font-bold">
                      v{item.version} <span className="text-paper/40">· build {item.build}</span>
                      {item.mandatory && <span className="ml-2 rounded-full bg-coral/20 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-coral">Wajib</span>}
                    </p>
                    <p className="mt-0.5 text-[12px] text-paper/45">{item.fileName} · {(item.bytes / 1_000_000).toFixed(2)} MB · {formatDate(item.publishedAt)}</p>
                  </div>
                  <code className="truncate font-mono text-[10px] text-paper/30">{item.sha256.slice(0, 16)}…</code>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="mt-8 rounded-[24px] border border-paper/10 bg-paper/[0.04]">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-paper/10 px-5 py-4">
            <h2 className="inline-flex items-center gap-2 font-display text-[15px] font-bold">
              <Users className="h-4 w-4 text-coral" /> Pengguna &amp; penggunaan hari ini
            </h2>
            <div className="flex items-center gap-3">
              {users.totals && (
                <span className="text-[11px] text-paper/45">
                  {users.totals.totalUsers} pengguna · {users.totals.admins} admin
                  {users.period ? ` · ${users.period}` : ""}
                </span>
              )}
              <button type="button" onClick={loadUsers} disabled={users.loading} className="inline-flex items-center gap-2 rounded-xl border border-paper/15 px-3 py-1.5 text-[11px] font-semibold hover:border-paper/40 disabled:opacity-50">
                <RefreshCw className={`h-3 w-3 ${users.loading ? "animate-spin" : ""}`} /> Muat ulang
              </button>
            </div>
          </div>
          {users.error ? (
            <p className="px-5 py-6 text-[13px] text-red-300">{users.error}</p>
          ) : users.loading ? (
            <p className="px-5 py-6 text-[13px] text-paper/50">Memuat…</p>
          ) : users.items.length === 0 ? (
            <p className="px-5 py-6 text-[13px] text-paper/50">Belum ada pengguna.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[760px] text-left text-[12px]">
                <thead className="text-[10px] uppercase tracking-[0.12em] text-paper/35">
                  <tr className="border-b border-paper/10">
                    <th className="px-5 py-3 font-semibold">Pengguna</th>
                    <th className="px-5 py-3 font-semibold">Paket</th>
                    <th className="px-5 py-3 font-semibold">Aktivasi</th>
                    <th className="px-5 py-3 font-semibold">Downloader</th>
                    <th className="px-5 py-3 font-semibold">Hapus latar</th>
                    <th className="px-5 py-3 font-semibold">Vektor</th>
                    <th className="px-5 py-3 font-semibold">Terdaftar</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-paper/10">
                  {users.items.map((item) => (
                    <tr key={item.id}>
                      <td className="px-5 py-3">
                        <p className="font-semibold text-paper">{item.name || item.email}</p>
                        <p className="text-[10px] text-paper/35">
                          {item.email}
                          {item.role === "admin" ? " · admin" : ""}
                        </p>
                      </td>
                      <td className="px-5 py-3">
                        <span className="rounded-full bg-paper/10 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-paper/70">
                          {item.planName ?? item.planCode ?? "Free"}
                        </span>
                      </td>
                      {["activation", "media", "removebg", "vectorize"].map((key) => (
                        <td key={key} className="px-5 py-3 font-mono text-[11px] text-paper/65">
                          {item.usage?.[key] ?? 0}
                        </td>
                      ))}
                      <td className="px-5 py-3 text-paper/45">{formatDate(item.createdAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <section className="mt-8 rounded-[24px] border border-paper/10 bg-paper/[0.04]">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-paper/10 px-5 py-4">
            <h2 className="inline-flex items-center gap-2 font-display text-[15px] font-bold">
              <CreditCard className="h-4 w-4 text-coral" /> Riwayat pembayaran
            </h2>
            <div className="flex items-center gap-3">
              {payments.totals && (
                <span className="text-[11px] text-paper/45">
                  {payments.totals.paidCount} lunas · {formatRupiah(payments.totals.paidIdr)} · {payments.totals.pendingCount} menunggu
                </span>
              )}
              <button type="button" onClick={loadPayments} disabled={payments.loading} className="inline-flex items-center gap-2 rounded-xl border border-paper/15 px-3 py-1.5 text-[11px] font-semibold hover:border-paper/40 disabled:opacity-50">
                <RefreshCw className={`h-3 w-3 ${payments.loading ? "animate-spin" : ""}`} /> Muat ulang
              </button>
            </div>
          </div>
          {payments.error ? (
            <p className="px-5 py-6 text-[13px] text-red-300">{payments.error}</p>
          ) : payments.loading ? (
            <p className="px-5 py-6 text-[13px] text-paper/50">Memuat…</p>
          ) : payments.items.length === 0 ? (
            <p className="px-5 py-6 text-[13px] text-paper/50">Belum ada pembayaran.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[640px] text-left text-[12px]">
                <thead className="text-[10px] uppercase tracking-[0.12em] text-paper/35">
                  <tr className="border-b border-paper/10">
                    <th className="px-5 py-3 font-semibold">Pengguna</th>
                    <th className="px-5 py-3 font-semibold">Paket</th>
                    <th className="px-5 py-3 font-semibold">Jumlah</th>
                    <th className="px-5 py-3 font-semibold">Status</th>
                    <th className="px-5 py-3 font-semibold">Tanggal</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-paper/10">
                  {payments.items.map((payment) => (
                    <tr key={payment.id}>
                      <td className="px-5 py-3">
                        <p className="font-semibold text-paper">{payment.email ?? "—"}</p>
                        <p className="text-[10px] text-paper/35">{payment.providerRef}</p>
                      </td>
                      <td className="px-5 py-3 text-paper/65">{payment.planName ?? payment.planCode ?? "—"}</td>
                      <td className="px-5 py-3 font-semibold">{formatRupiah(payment.amountIdr)}</td>
                      <td className="px-5 py-3">
                        <span className="rounded-full bg-paper/10 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-paper/70">
                          {paymentStatusLabel[payment.status] ?? payment.status}
                        </span>
                      </td>
                      <td className="px-5 py-3 text-paper/45">{formatDate(payment.paidAt ?? payment.createdAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
