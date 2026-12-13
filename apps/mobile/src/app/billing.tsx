import { useEffect, useState } from "react";
import { ActivityIndicator, Linking, Pressable, Text, TextInput, View } from "react-native";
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
  type Subscription
} from "../lib/api";
import { googleSignInSupported, requestGoogleIdToken } from "../features/account/google-signin";
import { palette } from "../theme/tokens";

const statusLabel: Record<string, string> = {
  paid: "Lunas",
  pending: "Menunggu",
  failed: "Gagal",
  expired: "Kedaluwarsa",
  canceled: "Dibatalkan"
};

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

function LoginCard() {
  const requestOtp = useAccountStore((state) => state.requestOtp);
  const signIn = useAccountStore((state) => state.signIn);
  const signInWithGoogleToken = useAccountStore((state) => state.signInWithGoogleToken);
  const [step, setStep] = useState<"email" | "otp">("email");
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [busy, setBusy] = useState(false);
  const [googleBusy, setGoogleBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [google, setGoogle] = useState<{ enabled: boolean; clientId: string | null }>({ enabled: false, clientId: null });

  // Google Sign-In is only offered when the backend is configured for it and
  // this build actually contains the native module.
  useEffect(() => {
    let active = true;
    Promise.all([getProviders().catch(() => null), googleSignInSupported()])
      .then(([providers, nativeAvailable]) => {
        if (!active) return;
        setGoogle({
          enabled: Boolean(providers?.auth.google && providers.googleClientId && nativeAvailable),
          clientId: providers?.googleClientId ?? null
        });
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, []);

  async function signInWithGoogle() {
    if (!google.clientId || googleBusy) return;
    setGoogleBusy(true);
    setError("");
    try {
      const idToken = await requestGoogleIdToken(google.clientId);
      await signInWithGoogleToken(idToken);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Masuk dengan Google gagal.");
    } finally {
      setGoogleBusy(false);
    }
  }

  async function sendCode() {
    if (!email.trim()) return;
    setBusy(true);
    setError("");
    setNotice("");
    try {
      await requestOtp(email);
      setStep("otp");
      setNotice("Kode masuk sudah dikirim. Periksa email dan folder spam.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Kode gagal dikirim.");
    } finally {
      setBusy(false);
    }
  }

  async function verify() {
    if (otp.length !== 6) return;
    setBusy(true);
    setError("");
    try {
      await signIn(email, otp);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Kode tidak valid.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <Card className="mt-2">
      <View className="flex-row items-center">
        <View className="h-11 w-11 items-center justify-center rounded-2xl bg-brand-coralSoft">
          <ShieldCheck color={palette.coral} size={20} />
        </View>
        <View className="ml-3 flex-1">
          <Text className="text-[15px] font-extrabold text-light-text dark:text-dark-text">Masuk atau daftar</Text>
          <Text className="mt-0.5 text-xs text-light-muted dark:text-dark-muted">
            Simpan profil dan lihat kuota harianmu.
          </Text>
        </View>
      </View>

      {google.enabled ? (
        <View className="mt-5">
          <PrimaryButton
            title="Lanjutkan dengan Google"
            icon={LogIn}
            loading={googleBusy}
            onPress={() => void signInWithGoogle()}
          />
          <View className="mt-4 flex-row items-center">
            <View className="h-px flex-1 bg-light-border dark:bg-dark-border" />
            <Text className="mx-3 text-[11px] font-bold uppercase tracking-wide text-light-muted dark:text-dark-muted">
              atau pakai email
            </Text>
            <View className="h-px flex-1 bg-light-border dark:bg-dark-border" />
          </View>
        </View>
      ) : null}

      <View className={google.enabled ? "mt-4" : "mt-5"}>
        <Text className="mb-1.5 text-[11px] font-extrabold uppercase tracking-wide text-light-muted dark:text-dark-muted">Email</Text>
        <View className="flex-row items-center rounded-control border border-light-border bg-light-background px-3 dark:border-dark-border dark:bg-dark-background">
          <Mail color={palette.light.muted} size={16} />
          <TextInput
            value={email}
            onChangeText={setEmail}
            editable={step === "email" && !busy}
            autoCapitalize="none"
            autoComplete="email"
            keyboardType="email-address"
            placeholder="kamu@contoh.com"
            placeholderTextColor={palette.light.muted}
            className="ml-2 h-12 flex-1 text-[15px] text-light-text dark:text-dark-text"
          />
        </View>
      </View>

      {step === "otp" ? (
        <View className="mt-4">
          <Text className="mb-1.5 text-[11px] font-extrabold uppercase tracking-wide text-light-muted dark:text-dark-muted">Kode 6 digit</Text>
          <TextInput
            value={otp}
            onChangeText={(value) => setOtp(value.replace(/\D/g, "").slice(0, 6))}
            keyboardType="number-pad"
            textContentType="oneTimeCode"
            maxLength={6}
            placeholder="000000"
            placeholderTextColor={palette.light.muted}
            className="h-14 rounded-control border border-light-border bg-light-background text-center font-mono text-2xl tracking-[8px] text-light-text dark:border-dark-border dark:bg-dark-background dark:text-dark-text"
          />
        </View>
      ) : null}

      {notice ? <Text className="mt-4 text-xs leading-5 text-brand-green">{notice}</Text> : null}
      {error ? <Text className="mt-4 text-xs leading-5 text-[#C0432F]">{error}</Text> : null}

      <PrimaryButton
        title={step === "email" ? "Kirim kode masuk" : "Masuk"}
        icon={step === "email" ? Sparkles : ShieldCheck}
        loading={busy}
        disabled={step === "email" ? !email.trim() : otp.length !== 6}
        onPress={step === "email" ? sendCode : verify}
      />

      {step === "otp" ? (
        <Pressable onPress={() => { setStep("email"); setOtp(""); setNotice(""); }} className="mt-4 items-center">
          <Text className="text-xs font-bold text-brand-coral">Ganti email atau kirim ulang</Text>
        </Pressable>
      ) : null}
    </Card>
  );
}

export default function BillingScreen() {
  const hydrated = useAccountStore((state) => state.hydrated);
  const user = useAccountStore((state) => state.user);
  const hydrate = useAccountStore((state) => state.hydrate);
  const signOut = useAccountStore((state) => state.signOut);

  const [plans, setPlans] = useState<Plan[]>([]);
  const [subscription, setSubscription] = useState<Subscription | null>(null);
  const [entitlement, setEntitlement] = useState<Entitlement | null>(null);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(false);
  const [busyPlan, setBusyPlan] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    hydrate();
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

  async function choosePlan(plan: Plan) {
    setBusyPlan(plan.code);
    setNotice("");
    try {
      const checkout = await createCheckout(plan.code);
      const supported = await Linking.canOpenURL(checkout.paymentUrl);
      if (!supported) throw new Error("Tautan pembayaran tidak dapat dibuka.");
      await Linking.openURL(checkout.paymentUrl);
    } catch (err) {
      const code = (err as { code?: string })?.code;
      if (code === "PAYMENTS_DISABLED") {
        setNotice("Pembayaran sedang disiapkan. Pendaftaran DOKU belum selesai, jadi transaksi belum dapat diproses.");
      } else {
        notifyError("Pembayaran belum bisa dimulai", err instanceof Error ? err.message : "Coba lagi nanti.");
      }
    } finally {
      setBusyPlan("");
    }
  }

  if (!hydrated) {
    return (
      <Screen>
        <AppHeader title="Langganan" subtitle="Akun dan pembayaran" />
        <View className="mt-10 items-center">
          <ActivityIndicator color={palette.coral} />
        </View>
      </Screen>
    );
  }

  const activePlan = subscription && ["active", "paid"].includes(subscription.status) ? subscription.planCode : null;

  return (
    <Screen>
      <AppHeader
        title="Langganan"
        subtitle="Paket dan riwayat pembayaran"
        right={
          user ? (
            <Pressable accessibilityRole="button" accessibilityLabel="Keluar" onPress={signOut} className="h-10 w-10 items-center justify-center rounded-2xl bg-brand-coralSoft">
              <LogOut color={palette.coral} size={18} />
            </Pressable>
          ) : null
        }
      />

      {!user ? <LoginCard /> : null}

      {user ? (
        <>
          <Card className="mt-2">
            <Text className="text-[11px] font-extrabold uppercase tracking-wide text-light-muted dark:text-dark-muted">Akun</Text>
            <Text className="mt-1 text-[15px] font-extrabold text-light-text dark:text-dark-text">{user.email}</Text>
            <Text className="mt-1 text-xs text-light-muted dark:text-dark-muted">
              Status: {subscription ? `${subscription.planName} · ${statusLabel[subscription.status] ?? subscription.status}` : "Free · belum berlangganan"}
            </Text>
          </Card>

          {entitlement ? (
            <Card className="mt-3">
              <View className="flex-row items-center justify-between">
                <Text className="text-[11px] font-extrabold uppercase tracking-wide text-light-muted dark:text-dark-muted">
                  Kuota harian · {entitlement.planName}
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

          {notice ? (
            <View className="mt-4 rounded-control bg-brand-coralSoft p-3">
              <Text className="text-xs leading-5 text-[#8C2F22]">{notice}</Text>
            </View>
          ) : null}

          <Text className="mb-2 mt-6 text-[11px] font-extrabold uppercase tracking-wide text-light-muted dark:text-dark-muted">Paket</Text>
          <View className="gap-3">
            {plans.map((plan) => {
              const free = plan.priceIdr === 0;
              const active = activePlan === plan.code;
              return (
                <Card key={plan.code}>
                  <View className="flex-row items-start justify-between">
                    <View className="flex-1 pr-3">
                      <Text className="text-[15px] font-extrabold text-light-text dark:text-dark-text">{plan.name}</Text>
                      <Text className="mt-1 text-xl font-extrabold text-brand-coral">
                        {free ? "Gratis" : rupiah(plan.priceIdr)}
                        {!free ? <Text className="text-xs font-bold text-light-muted dark:text-dark-muted">/{intervalLabel(plan.interval)}</Text> : null}
                      </Text>
                    </View>
                    {active ? (
                      <View className="rounded-pill bg-brand-greenSoft px-2.5 py-1">
                        <Text className="text-[9px] font-extrabold uppercase tracking-wide text-[#1F6B5C]">Aktif</Text>
                      </View>
                    ) : null}
                  </View>
                  <View className="mt-3 gap-1.5">
                    {(plan.features ?? []).slice(0, 5).map((feature) => (
                      <View key={feature} className="flex-row items-start">
                        <Check color={palette.coral} size={14} />
                        <Text className="ml-2 flex-1 text-xs leading-5 text-light-muted dark:text-dark-muted">{feature}</Text>
                      </View>
                    ))}
                  </View>
                  {plan.toolLimits ? (
                    <Text className="mt-2 text-[10px] leading-4 text-light-muted dark:text-dark-muted">
                      Harian:{" "}
                      {[
                        ["activation", "aktivasi"],
                        ["media", "downloader"],
                        ["removebg", "hapus latar"],
                        ["vectorize", "vektor"],
                        ["document", "kompres dokumen"]
                      ]
                        .filter(([key]) => plan.toolLimits?.[key] !== undefined)
                        .map(([key, label]) => `${limitLabel(plan.toolLimits?.[key] ?? 0)} ${label}`)
                        .join(" · ")}
                    </Text>
                  ) : null}
                  <PrimaryButton
                    title={active ? "Paket aktif" : free ? "Termasuk" : "Pilih paket"}
                    icon={CreditCard}
                    loading={busyPlan === plan.code}
                    disabled={free || active || Boolean(busyPlan)}
                    onPress={() => choosePlan(plan)}
                  />
                </Card>
              );
            })}
          </View>

          <Text className="mb-2 mt-6 text-[11px] font-extrabold uppercase tracking-wide text-light-muted dark:text-dark-muted">Riwayat pembayaran</Text>
          {loading ? (
            <View className="items-center py-6"><ActivityIndicator color={palette.coral} /></View>
          ) : payments.length === 0 ? (
            <Card><Text className="text-sm text-light-muted dark:text-dark-muted">Belum ada pembayaran.</Text></Card>
          ) : (
            <View className="gap-3">
              {payments.map((payment) => (
                <Card key={payment.id}>
                  <View className="flex-row items-center justify-between">
                    <View className="flex-row items-center">
                      <Receipt color={palette.coral} size={16} />
                      <Text className="ml-2 text-sm font-extrabold text-light-text dark:text-dark-text">
                        {payment.planName ?? payment.planCode ?? "Langganan DockKey"}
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
