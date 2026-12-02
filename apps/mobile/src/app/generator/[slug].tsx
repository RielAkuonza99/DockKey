import { useEffect, useMemo, useState } from "react";
import { BackHandler, Pressable, Text, TextInput, View } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { ArrowRight, Check, CheckCircle2, Mail, ShieldCheck, Sparkles } from "lucide-react-native";
import { Screen } from "../../components/ui/Screen";
import { Card } from "../../components/ui/Card";
import { AppHeader } from "../../components/ui/AppHeader";
import { PrimaryButton } from "../../components/ui/PrimaryButton";
import { confirmDialog, notifyError, notifyInfo, notifySuccess, notifyWarning } from "../../components/feedback/dialog-store";
import { sendVerificationEmail, verifyEmail } from "../../lib/api";
import { useHistoryStore } from "../../features/history/history-store";
import { palette } from "../../theme/tokens";
import { useThemeColors } from "../../theme/use-theme-colors";

type Step = "email" | "sent" | "pending" | "done";

const steps: { id: Step; label: string }[] = [
  { id: "email", label: "Email" },
  { id: "sent", label: "Magic link" },
  { id: "done", label: "Selesai" }
];

function stepIndex(step: Step) {
  if (step === "email") return 0;
  if (step === "sent" || step === "pending") return 1;
  return 2;
}

export default function GeneratorScreen() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const router = useRouter();
  const c = useThemeColors();
  const [email, setEmail] = useState("");
  const [magicLink, setMagicLink] = useState("");
  const [step, setStep] = useState<Step>("email");
  const [loading, setLoading] = useState(false);
  const [emailError, setEmailError] = useState<string | null>(null);
  const [linkError, setLinkError] = useState<string | null>(null);
  const [focused, setFocused] = useState<"email" | "link" | null>(null);
  const addItem = useHistoryStore((state) => state.addItem);

  const title = useMemo(
    () => (slug === "am-generator" ? "Alight Motion Generator" : "Generator"),
    [slug]
  );
  const activeStep = stepIndex(step);
  const validEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());

  function goBack() {
    if (loading) {
      notifyInfo("Tunggu sebentar", "Permintaan sedang diproses. Jangan keluar sampai selesai.");
      return;
    }
    if (step === "email" || step === "done") {
      router.back();
      return;
    }
    confirmDialog({
      title: "Batalkan proses?",
      message: "Email sudah dikirim. Kalau keluar sekarang, kamu bisa memulai ulang kapan saja dari halaman generator.",
      confirmLabel: "Keluar",
      cancelLabel: "Tetap di sini",
      destructive: true,
      onConfirm: () => router.back()
    });
  }

  useEffect(() => {
    if (step === "email" || step === "done") return;
    const subscription = BackHandler.addEventListener("hardwareBackPress", () => {
      goBack();
      return true;
    });
    return () => subscription.remove();
    // goBack is intentionally re-created whenever the step changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step]);

  function validateEmail() {
    if (!email.trim()) {
      setEmailError("Masukkan alamat email terlebih dahulu.");
      return false;
    }
    if (!validEmail) {
      setEmailError("Format email belum benar. Contoh: nama@email.com");
      return false;
    }
    setEmailError(null);
    return true;
  }

  function validateLink() {
    const value = magicLink.trim();
    if (!value) {
      setLinkError("Tempel magic link dari email Alight Motion.");
      return false;
    }
    if (!/^https:\/\//i.test(value)) {
      setLinkError("Magic link harus diawali https:// dan disalin utuh.");
      return false;
    }
    setLinkError(null);
    return true;
  }

  async function submit(action: "send" | "verify") {
    if (loading) return;
    if (!validateEmail()) return;
    if (action === "verify" && !validateLink()) return;

    setLoading(true);
    try {
      const result =
        action === "send"
          ? await sendVerificationEmail(email.trim())
          : await verifyEmail(email.trim(), magicLink.trim());

      addItem({
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        email: email.trim(),
        action,
        status: "success",
        verification: result.status,
        message: result.message,
        createdAt: new Date().toISOString()
      });

      if (action === "send") {
        setStep("sent");
      } else if (result.status === "completed") {
        setStep("done");
        notifySuccess("Verifikasi selesai", "Layanan aktivasi sudah memproses magic link. Kamu bisa lanjut di aplikasi Alight Motion.");
      } else {
        setStep("pending");
        notifyWarning("Verifikasi belum selesai", "Layanan aktivasi menerima tautan, tetapi prosesnya belum tuntas. Coba lagi beberapa saat.");
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : "Terjadi kesalahan yang tidak diketahui.";
      addItem({
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        email: email.trim(),
        action,
        status: "failed",
        message,
        createdAt: new Date().toISOString()
      });
      notifyError(action === "send" ? "Email gagal dikirim" : "Verifikasi gagal", message);
    } finally {
      setLoading(false);
    }
  }

  function reset() {
    setEmail("");
    setMagicLink("");
    setEmailError(null);
    setLinkError(null);
    setStep("email");
  }

  const headline =
    step === "done"
      ? "Verifikasi selesai"
      : step === "pending"
        ? "Verifikasi belum tuntas"
        : step === "sent"
          ? "Periksa emailmu"
          : "Aktivasi lewat email";

  const description =
    step === "email"
      ? "Masukkan email yang akan menerima tautan verifikasi Alight Motion."
      : step === "sent"
        ? `Email verifikasi dikirim ke ${email}. Periksa inbox dan folder spam.`
        : step === "pending"
          ? "Tempel magic link dari email Alight Motion untuk menyelesaikan verifikasi."
          : "Magic link sudah diproses. Kamu bisa kembali ke aplikasi Alight Motion.";

  return (
    <Screen>
      <AppHeader title={title} subtitle="Aktivasi Alight Motion" onBack={goBack} />

      <View className="mb-6 flex-row items-center">
        {steps.map((item, index) => {
          const done = index < activeStep;
          const current = index === activeStep;
          return (
            <View key={item.id} className="flex-1 flex-row items-center">
              <View
                className="h-7 w-7 items-center justify-center rounded-full border"
                style={{
                  backgroundColor: done ? c.success : current ? c.accentFill : "transparent",
                  borderColor: done ? c.success : current ? c.accentFill : c.border
                }}
              >
                {done ? (
                  <Check color={palette.onAccent} size={14} strokeWidth={3} />
                ) : (
                  <Text
                    className="text-[11px] font-extrabold"
                    style={{ color: current ? c.onAccent : c.muted }}
                  >
                    {index + 1}
                  </Text>
                )}
              </View>
              <Text
                className="ml-2 text-[11px] font-bold"
                style={{ color: current || done ? c.text : c.muted }}
              >
                {item.label}
              </Text>
              {index < steps.length - 1 ? (
                <View
                  className="mx-2 h-[2px] flex-1 rounded-pill"
                  style={{ backgroundColor: index < activeStep ? c.success : c.border }}
                />
              ) : null}
            </View>
          );
        })}
      </View>

      <View className="mb-5">
        <View className="flex-row items-center">
          <View className="mr-2 h-1.5 w-1.5 rounded-full bg-brand-accent" />
          <Text className="text-[10px] font-extrabold uppercase tracking-[2.5px] text-light-muted dark:text-dark-muted">
            DockKey × Alight Motion
          </Text>
        </View>
        <Text className="mt-3 text-[30px] font-extrabold leading-9 tracking-[-0.8px] text-light-text dark:text-dark-text">
          {headline}
        </Text>
        <Text className="mt-2 text-sm leading-6 text-light-muted dark:text-dark-muted">{description}</Text>
      </View>

      <Card className="mb-4">
        <View className="mb-4 flex-row items-center">
          <View className="h-11 w-11 items-center justify-center rounded-2xl bg-brand-accent/10 dark:bg-brand-accent/15">
            <Mail color={c.accent} size={21} />
          </View>
          <View className="ml-3 flex-1">
            <Text className="text-base font-extrabold text-light-text dark:text-dark-text">Email verifikasi</Text>
            <Text className="text-xs text-light-muted dark:text-dark-muted">Pastikan alamat email benar</Text>
          </View>
        </View>
        <TextInput
          value={email}
          onChangeText={(value) => {
            setEmail(value);
            if (emailError) setEmailError(null);
          }}
          onFocus={() => setFocused("email")}
          onBlur={() => setFocused(null)}
          editable={step === "email" && !loading}
          keyboardType="email-address"
          autoCapitalize="none"
          autoCorrect={false}
          placeholder="nama@email.com"
          placeholderTextColor={c.faint}
          className="h-14 rounded-control border bg-light-background px-4 text-base text-light-text dark:bg-dark-elevated dark:text-dark-text"
          style={{
            borderColor: emailError ? c.danger : focused === "email" ? c.accentFill : c.border
          }}
        />
        {emailError ? (
          <Text className="mt-2 text-xs font-semibold" style={{ color: c.danger }}>
            {emailError}
          </Text>
        ) : null}
        {step === "email" ? (
          <View className="mt-4">
            <PrimaryButton
              title="Kirim email verifikasi"
              icon={ArrowRight}
              loading={loading}
              onPress={() => void submit("send")}
            />
          </View>
        ) : (
          <View className="mt-4 flex-row items-center">
            <CheckCircle2 color={c.success} size={16} />
            <Text className="ml-2 flex-1 text-xs text-light-muted dark:text-dark-muted">
              Email terkirim. Lanjutkan dengan magic link di bawah.
            </Text>
          </View>
        )}
      </Card>

      {step === "sent" || step === "pending" ? (
        <Card className="mb-4">
          <View className="flex-row items-center">
            <View className="h-10 w-10 items-center justify-center rounded-2xl bg-brand-green/10">
              <ShieldCheck color={c.success} size={20} />
            </View>
            <Text className="ml-3 flex-1 text-base font-extrabold text-light-text dark:text-dark-text">
              Sudah memeriksa email?
            </Text>
          </View>
          <Text className="my-3 text-sm leading-6 text-light-muted dark:text-dark-muted">
            Buka email dari Alight Motion, salin seluruh tautan magic link, lalu tempel di kolom berikut. DockKey
            mengirim tautan itu ke layanan pemroses untuk diverifikasi.
          </Text>
          <TextInput
            value={magicLink}
            onChangeText={(value) => {
              setMagicLink(value);
              if (linkError) setLinkError(null);
            }}
            onFocus={() => setFocused("link")}
            onBlur={() => setFocused(null)}
            editable={!loading}
            autoCapitalize="none"
            autoCorrect={false}
            keyboardType="url"
            placeholder="https://..."
            placeholderTextColor={c.faint}
            className="h-14 rounded-control border bg-light-background px-4 text-sm text-light-text dark:bg-dark-elevated dark:text-dark-text"
            style={{
              borderColor: linkError ? c.danger : focused === "link" ? c.accentFill : c.border
            }}
          />
          {linkError ? (
            <Text className="mt-2 text-xs font-semibold" style={{ color: c.danger }}>
              {linkError}
            </Text>
          ) : null}
          <View className="mt-4">
            <PrimaryButton
              title="Verifikasi magic link"
              icon={ShieldCheck}
              loading={loading}
              onPress={() => void submit("verify")}
            />
          </View>
          <Pressable
            accessibilityRole="button"
            disabled={loading}
            onPress={() => {
              setMagicLink("");
              setLinkError(null);
              setStep("email");
            }}
            className="mt-3 items-center py-2"
          >
            <Text className="text-sm font-bold text-brand-accentInk dark:text-brand-accent">Gunakan email lain</Text>
          </Pressable>
        </Card>
      ) : null}

      {step === "done" ? (
        <Card padded={false} className="mb-4 items-center px-4 py-8">
          <View className="h-16 w-16 items-center justify-center rounded-full bg-brand-accent">
            <CheckCircle2 color={palette.onAccent} size={34} />
          </View>
          <Text className="mt-4 text-xl font-extrabold text-light-text dark:text-dark-text">Semua selesai</Text>
          <Text className="mt-2 text-center text-sm leading-6 text-light-muted dark:text-dark-muted">
            Magic link sudah diproses. DockKey tidak menyimpan atau menampilkan token sesi layanan.
          </Text>
          <View className="mt-5 w-full">
            <PrimaryButton title="Buat permintaan baru" onPress={reset} />
          </View>
        </Card>
      ) : null}

      <View className="mt-2 flex-row items-start">
        <Sparkles color={c.faint} size={14} style={{ marginTop: 2 }} />
        <Text className="ml-2 flex-1 text-xs leading-5 text-light-muted dark:text-dark-muted">
          DockKey tidak meminta password email. Magic link bersifat pribadi; jangan bagikan kepada siapa pun.
        </Text>
      </View>
    </Screen>
  );
}
