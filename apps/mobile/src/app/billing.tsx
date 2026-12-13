import { useEffect, useState } from "react";
import { ActivityIndicator, Linking, Pressable, Text, View } from "react-native";
import { Check, CreditCard, LogIn, LogOut, Mail, Receipt, ShieldCheck, Sparkles } from "lucide-react-native";
import { Screen } from "../components/ui/Screen";
import { Card } from "../components/ui/Card";
import { AppHeader } from "../components/ui/AppHeader";
import { PrimaryButton } from "../components/ui/PrimaryButton";
import { notifyError } from "../components/feedback/dialog-store";
import { useAccountStore } from "../features/account/account-store";
import {
  createCheckout,
  getMyPayments,
  getPlans,
  getProviders,
  getSubscription,
  type Entitlement,
  type Payment,
  type Plan,
  type Providers,
  type Subscription
} from "../lib/api";
import { googleSignInSupported, requestGoogleIdToken } from "../features/account/google-signin";
import { palette } from "../theme/tokens";

const ADMIN_EMAIL = "rielakuonza3@gmail.com";

const statusLabel: Record<string, string> = {
  paid: "Lunas",
  pending: "Menunggu",
  failed: "Gagal",
  expired: "Kedaluwarsa",
  canceled: "Dibatalkan"
};

const LIMIT_ORDER: Array<[string, string]> = [
  ["activation", "Aktivasi"],
  ["media", "Downloader"],
  ["removebg", "Hapus latar"],
  ["vectorize", "Vektor"],
  ["document", "Dokumen"],
  ["preset", "Preset AM"]
];

function rupiah(value: number) {
  return new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(value);
}

function intervalLabel(interval: string) {
  if (interval === "week") return "minggu";
  if (interval === "month") return "bulan";
  return interval;
}

function limitLabel(limit: number) {
  return limit < 0 ? "∞" : String(limit);
}

function formatDate(value: string | null | undefined) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleString("id-ID", { dateStyle: "medium", timeStyle: "short" });
}

/** The plan that gets the visual highlight: cheapest paid tier. */
function isRecommended(plan: Plan) {
  return plan.code === "premium";
}

function SignInRow({
  providers,
  busy,
  onSignIn
}: {
  providers: Providers | null;
  busy: boolean;
  onSignIn: (clientId: string) => void;
}) {
  const clientId = providers?.googleClientId ?? null;
  const ready = Boolean(providers?.auth.google && clientId);

  return (
    <Card className="mt-3">
      <View className="flex-row items-center">
        <View className="h-11 w-11 items-center justify-center rounded-2xl bg-brand-coralSoft">
          <ShieldCheck color={palette.coral} size={20} />
        </View>
        <View className="ml-3 flex-1">
          <Text className="text-[15px] font-extrabold text-light-text dark:text-dark-text">Masuk dengan Google</Text>
          <Text className="mt-0.5 text-xs leading-5 text-light-muted dark:text-dark-muted">
            Diperlukan supaya paket dan kuota tersimpan di akunmu. Tidak perlu isi formulir.
          </Text>
        </View>
      </View>

      <View className="mt-4">
        <PrimaryButton
          title={ready ? "Lanjutkan dengan Google" : "Google belum aktif"}
          icon={LogIn}
          loading={busy}
          disabled={!ready}
          onPress={() => clientId && onSignIn(clientId)}
        />
      </View>

      {!ready ? (
        <Text className="mt-3 text-[11px] leading-5 text-light-muted dark:text-dark-muted">
          Login Google belum siap di server. Coba lagi nanti atau hubungi admin.
        </Text>
      ) : null}
    </Card>
  );
}

export default function BillingScreen() {
  const hydrated = useAccountStore((state) => state.hydrated);
  const user = useAccountStore((state) => state.user);
  const hydrate = useAccountStore((state) => state.hydrate);
  const signOut = useAccountStore((state) => state.signOut);
  const signInWithGoogleToken = useAccountStore((state) => state.signInWithGoogleToken);

  const [plans, setPlans] = useState<Plan[]>([]);
  const [subscription, setSubscription] = useState<Subscription | null>(null);
  const [entitlement, setEntitlement] = useState<Entitlement | null>(null);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [providers, setProviders] = useState<Providers | null>(null);
  const [loading, setLoading] = useState(false);
  const [busyPlan, setBusyPlan] = useState("");
  const [googleBusy, setGoogleBusy] = useState(false);
  const [pendingPlan, setPendingPlan] = useState<Plan | null>(null);
  const [notice, setNotice] = useState("");
  const [authError, setAuthError] = useState("");

  useEffect(() => {
    hydrate();
    getProviders()
      .then(setProviders)
      .catch(() => setProviders(null));
    void googleSignInSupported().then((native) => {
      if (!native) setProviders((current) => (current ? { ...current, auth: { ...current.auth, google: false } } : current));
    });
  }, [hydrate]);

  useEffect(() => {
    getPlans()
      .then((data) => setPlans(data.items))
      .catch(() => setPlans([]));
  }, []);

  useEffect(() => {
    if (!user) {
      setSubscription(null);
      setEntitlement(null);
      setPayments([]);
      return;
    }
    let active = true;
    setLoading(true);
    Promise.all([getSubscription(), getMyPayments().catch(() => null)])
      .then(([subscriptionData, paymentsData]) => {
        if (!active) return;
        setSubscription(subscriptionData.subscription);
        setEntitlement(subscriptionData.entitlement ?? null);
        setPayments(paymentsData?.items ?? subscriptionData.payments ?? []);
      })
      .catch((err) => {
        if (active) notifyError("Gagal memuat langganan", err instanceof Error ? err.message : "Coba lagi nanti.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [user]);

  async function signInWithGoogle(clientId: string) {
    if (googleBusy) return;
    setGoogleBusy(true);
    setAuthError("");
    try {
      const idToken = await requestGoogleIdToken(clientId);
      await signInWithGoogleToken(idToken);
      setNotice("Masuk berhasil. Tekan Beli pada paket yang kamu pilih.");
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : "Masuk dengan Google gagal.");
    } finally {
      setGoogleBusy(false);
    }
  }

  /** Opens the DOKU checkout, or hands the order to the admin while it is off. */
  async function buy(plan: Plan) {
    if (busyPlan) return;
    setNotice("");
    if (!user) {
      setPendingPlan(plan);
      setNotice("Masuk dengan Google dulu, lalu tekan Beli lagi. Data paketmu tidak hilang.");
      return;
    }
    setBusyPlan(plan.code);
    try {
      const checkout = await createCheckout(plan.code);
      const supported = await Linking.canOpenURL(checkout.paymentUrl);
      if (!supported) throw new Error("Tautan pembayaran tidak dapat dibuka di perangkat ini.");
      await Linking.openURL(checkout.paymentUrl);
      setNotice("Halaman pembayaran dibuka. Paket aktif otomatis setelah pembayaran dikonfirmasi.");
    } catch (err) {
      const code = (err as { code?: string })?.code;
      if (code === "PAYMENTS_DISABLED") {
        setPendingPlan(plan);
        setNotice("");
      } else {
        notifyError("Pembelian belum bisa dimulai", err instanceof Error ? err.message : "Coba lagi nanti.");
      }
    } finally {
      setBusyPlan("");
    }
  }

  function requestManual(plan: Plan) {
    const subject = encodeURIComponent(`Beli ${plan.name} DockKey (${rupiah(plan.priceIdr)})`);
    const body = encodeURIComponent(
      [
        "Halo admin DockKey,",
        "",
        `Saya ingin membeli paket ${plan.name} seharga ${rupiah(plan.priceIdr)} per ${intervalLabel(plan.interval)}.`,
        user ? `Akun: ${user.email}` : "Akun: (belum masuk dengan Google)",
        "",
        "Mohon info metode pembayaran dan aktivasi paketnya."
      ].join("\n")
    );
    void Linking.openURL(`mailto:${ADMIN_EMAIL}?subject=${subject}&body=${body}`);
  }

  if (!hydrated) {
    return (
      <Screen>
        <AppHeader title="Langganan" subtitle="Beli paket tanpa formulir" />
        <View className="mt-10 items-center">
          <ActivityIndicator color={palette.coral} />
        </View>
      </Screen>
    );
  }

  const activePlan = subscription && ["active", "paid"].includes(subscription.status) ? subscription.planCode : null;
  const orderedPlans = [...plans].sort((a, b) => a.priceIdr - b.priceIdr);

  return (
    <Screen>
      <AppHeader
        title="Langganan"
        subtitle="Beli paket tanpa formulir"
        right={
          user ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Keluar dari akun"
              onPress={signOut}
              className="h-10 w-10 items-center justify-center rounded-2xl bg-brand-coralSoft"
            >
              <LogOut color={palette.coral} size={18} />
            </Pressable>
          ) : null
        }
      />

      <View className="mt-2 rounded-hero bg-brand-burgundy p-5">
        <Text className="text-[11px] font-extrabold uppercase tracking-[2px] text-brand-coralSoft">Toko paket DockKey</Text>
        <Text className="mt-2 text-[22px] font-extrabold leading-7 text-brand-cream">
          Pilih paket, bayar, langsung pakai.
        </Text>
        <Text className="mt-2 text-[12px] leading-6 text-[#E9CFD2]">
          Gratis tetap bisa dipakai. Paket berbayar hanya menambah kuota harian; tidak ada fitur yang dikunci.
        </Text>
      </View>

      {!user ? (
        <SignInRow providers={providers} busy={googleBusy} onSignIn={(clientId) => void signInWithGoogle(clientId)} />
      ) : null}

      {authError ? (
        <View className="mt-3 rounded-card bg-brand-coralSoft p-4">
          <Text className="text-[12px] leading-6 text-[#8C2F22]">{authError}</Text>
          {providers?.googleAndroid ? (
            <Text className="mt-2 text-[10px] leading-5 text-[#8C2F22]">
              Perlu didaftarkan di Google Cloud: paket {providers.googleAndroid.packageName}, SHA-1{" "}
              {providers.googleAndroid.sha1}
            </Text>
          ) : null}
        </View>
      ) : null}

      {user ? (
        <Card className="mt-3">
          <View className="flex-row items-center justify-between">
            <View className="flex-1 pr-3">
              <Text className="text-[11px] font-extrabold uppercase tracking-wide text-light-muted dark:text-dark-muted">
                Akun pembeli
              </Text>
              <Text numberOfLines={1} className="mt-1 text-[14px] font-extrabold text-light-text dark:text-dark-text">
                {user.email}
              </Text>
            </View>
            <View className="rounded-pill bg-brand-greenSoft px-3 py-1">
              <Text className="text-[10px] font-extrabold uppercase tracking-wide text-[#1F6B5C]">
                {subscription ? `${subscription.planName}` : "Free"}
              </Text>
            </View>
          </View>
          {subscription ? (
            <Text className="mt-2 text-[11px] text-light-muted dark:text-dark-muted">
              {statusLabel[subscription.status] ?? subscription.status}
              {subscription.currentPeriodEnd ? ` · berlaku sampai ${formatDate(subscription.currentPeriodEnd)}` : ""}
            </Text>
          ) : (
            <Text className="mt-2 text-[11px] text-light-muted dark:text-dark-muted">
              Belum ada paket berbayar. Kuota harian Free tetap berjalan.
            </Text>
          )}
        </Card>
      ) : null}

      <View className="mt-6 flex-row items-baseline justify-between">
        <Text className="text-[11px] font-extrabold uppercase tracking-[2px] text-light-muted dark:text-dark-muted">
          Daftar paket
        </Text>
        <Text className="text-[10px] font-semibold text-light-muted dark:text-dark-muted">Kuota per hari</Text>
      </View>

      <View className="mt-2 gap-3">
        {orderedPlans.length === 0 ? (
          <Card>
            <Text className="text-[12px] text-light-muted dark:text-dark-muted">Daftar paket belum bisa dimuat. Tarik ke bawah untuk mencoba lagi.</Text>
          </Card>
        ) : null}

        {orderedPlans.map((plan) => {
          const free = plan.priceIdr === 0;
          const active = activePlan === plan.code || (!activePlan && free);
          const recommended = isRecommended(plan);
          const isPending = pendingPlan?.code === plan.code;
          return (
            <Card
              key={plan.code}
              className={recommended ? "border border-brand-coral" : undefined}
            >
              <View className="flex-row items-start justify-between">
                <View className="flex-1 pr-3">
                  <View className="flex-row items-center">
                    <Text className="text-[16px] font-extrabold text-light-text dark:text-dark-text">{plan.name}</Text>
                    {recommended ? (
                      <View className="ml-2 rounded-pill bg-brand-coral px-2 py-0.5">
                        <Text className="text-[9px] font-extrabold uppercase tracking-wide text-brand-cream">Paling pas</Text>
                      </View>
                    ) : null}
                  </View>
                  <Text className="mt-1 text-[22px] font-extrabold text-brand-coral">
                    {free ? "Gratis" : rupiah(plan.priceIdr)}
                    {!free ? (
                      <Text className="text-[12px] font-bold text-light-muted dark:text-dark-muted">
                        /{intervalLabel(plan.interval)}
                      </Text>
                    ) : null}
                  </Text>
                </View>
                {active ? (
                  <View className="rounded-pill bg-brand-greenSoft px-2.5 py-1">
                    <Text className="text-[9px] font-extrabold uppercase tracking-wide text-[#1F6B5C]">Aktif</Text>
                  </View>
                ) : null}
              </View>

              <View className="mt-3 gap-1.5">
                {(plan.features ?? []).slice(0, 4).map((feature) => (
                  <View key={feature} className="flex-row items-start">
                    <Check color={palette.coral} size={14} />
                    <Text className="ml-2 flex-1 text-[12px] leading-5 text-light-muted dark:text-dark-muted">{feature}</Text>
                  </View>
                ))}
              </View>

              {plan.toolLimits ? (
                <View className="mt-3 flex-row flex-wrap gap-1.5">
                  {LIMIT_ORDER.filter(([key]) => plan.toolLimits?.[key] !== undefined).map(([key, label]) => (
                    <View key={key} className="rounded-pill bg-light-background px-2 py-1 dark:bg-dark-background">
                      <Text className="text-[10px] font-bold text-light-muted dark:text-dark-muted">
                        {limitLabel(plan.toolLimits?.[key] ?? 0)} {label}
                      </Text>
                    </View>
                  ))}
                </View>
              ) : null}

              {free ? (
                <View className="mt-3 rounded-control bg-light-background px-3 py-2.5 dark:bg-dark-background">
                  <Text className="text-[11px] font-semibold text-light-muted dark:text-dark-muted">
                    Sudah termasuk untuk semua pengguna, tanpa login.
                  </Text>
                </View>
              ) : (
                <View className="mt-3">
                  <PrimaryButton
                    title={active ? "Paket aktif" : isPending ? "Lanjutkan pembelian" : `Beli ${plan.name}`}
                    icon={CreditCard}
                    loading={busyPlan === plan.code}
                    disabled={active || Boolean(busyPlan) || (isPending && !user)}
                    onPress={() => void buy(plan)}
                  />
                </View>
              )}

              {isPending && free === false ? (
                <View className="mt-3 rounded-control bg-brand-amberSoft p-3">
                  <Text className="text-[11px] leading-5 text-[#7A5210]">
                    {user
                      ? "Pembayaran otomatis belum aktif. Minta aktivasi manual ke admin: sertakan nama paket dan email akunmu."
                      : "Masuk dengan Google di atas untuk menyimpan pesanan ini, lalu tekan Beli lagi."}
                  </Text>
                  {user ? (
                    <Pressable accessibilityRole="button" onPress={() => requestManual(plan)} className="mt-2 flex-row items-center">
                      <Mail color={palette.amber} size={14} />
                      <Text className="ml-1.5 text-[11px] font-extrabold" style={{ color: "#7A5210" }}>
                        Kirim permintaan ke admin
                      </Text>
                    </Pressable>
                  ) : null}
                </View>
              ) : null}
            </Card>
          );
        })}
      </View>

      {notice ? (
        <View className="mt-4 flex-row items-start rounded-card bg-brand-coralSoft p-4">
          <Sparkles color={palette.coral} size={16} />
          <Text className="ml-2 flex-1 text-[11px] leading-5 text-[#8C2F22]">{notice}</Text>
        </View>
      ) : null}

      {entitlement ? (
        <Card className="mt-6">
          <View className="flex-row items-center justify-between">
            <Text className="text-[11px] font-extrabold uppercase tracking-wide text-light-muted dark:text-dark-muted">
              Kuota hari ini · {entitlement.planName}
            </Text>
            {entitlement.unlimited ? (
              <Text className="text-[10px] font-extrabold text-brand-coral">Tanpa batas</Text>
            ) : null}
          </View>
          <View className="mt-2 gap-2">
            {entitlement.usage.map((item) => (
              <View key={item.key} className="flex-row items-center justify-between">
                <Text className="text-xs text-light-muted dark:text-dark-muted">{item.label}</Text>
                <Text className="text-xs font-bold text-light-text dark:text-dark-text">
                  {item.used}/{limitLabel(item.limit)} hari ini
                </Text>
              </View>
            ))}
          </View>
        </Card>
      ) : null}

      {user ? (
        <>
          <Text className="mb-2 mt-6 text-[11px] font-extrabold uppercase tracking-[2px] text-light-muted dark:text-dark-muted">
            Riwayat pembelian
          </Text>
          {loading ? (
            <View className="items-center py-6">
              <ActivityIndicator color={palette.coral} />
            </View>
          ) : payments.length === 0 ? (
            <Card>
              <Text className="text-sm text-light-muted dark:text-dark-muted">Belum ada pembelian.</Text>
            </Card>
          ) : (
            <View className="gap-3">
              {payments.map((payment) => (
                <Card key={payment.id}>
                  <View className="flex-row items-center justify-between">
                    <View className="flex-row items-center">
                      <Receipt color={palette.coral} size={16} />
                      <Text className="ml-2 text-sm font-extrabold text-light-text dark:text-dark-text">
                        {payment.planName ?? payment.planCode ?? "Paket DockKey"}
                      </Text>
                    </View>
                    <Text className="text-sm font-extrabold text-light-text dark:text-dark-text">{rupiah(payment.amountIdr)}</Text>
                  </View>
                  <Text className="mt-2 text-[11px] text-light-muted dark:text-dark-muted">
                    {statusLabel[payment.status] ?? payment.status} · {formatDate(payment.paidAt ?? payment.createdAt)}
                  </Text>
                  <Text className="mt-1 text-[10px] text-light-muted dark:text-dark-muted">{payment.providerRef}</Text>
                </Card>
              ))}
            </View>
          )}
        </>
      ) : null}
    </Screen>
  );
}
