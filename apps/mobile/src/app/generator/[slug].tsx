import { useEffect, useMemo, useState } from "react";
import { BackHandler, Pressable, Text, TextInput, View } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { ArrowRight, CheckCircle2, ShieldCheck, Sparkles } from "lucide-react-native";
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
  const addItem = useHistoryStore((state) => state.addItem);

  const title = useMemo(() => (slug === "am-generator" ? "Alight Motion Generator" : "Generator"), [slug]);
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

  return (
    <Screen>
      <AppHeader title={title} subtitle="Aktivasi lewat email & magic link" onBack={goBack} />

      <Card>
        <Text className="text-[15px] font-extrabold text-light-text dark:text-dark-text">Alamat email</Text>
        <Text className="mt-1 text-[11px] leading-5 text-light-muted dark:text-dark-muted">
          Masukkan email yang akan menerima tautan verifikasi Alight Motion.
        </Text>
        <TextInput
          value={email}
          onChangeText={(value) => {
            setEmail(value);
            if (emailError) setEmailError(null);
          }}
          editable={step === "email" && !loading}
          keyboardType="email-address"
          autoCapitalize="none"
          autoCorrect={false}
          placeholder="nama@email.com"
          placeholderTextColor={c.faint}
          className="mt-3 rounded-control border bg-light-background px-4 text-base text-light-text dark:bg-dark-elevated dark:text-dark-text"
          style={{ height: 52, borderColor: emailError ? palette.coral : c.border }}
        />
        {emailError ? <Text className="mt-2 text-[12px] font-semibold text-brand-coral">{emailError}</Text> : null}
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
          <View className="mt-3 flex-row items-center">
            <CheckCircle2 color={palette.green} size={16} />
            <Text className="ml-2 flex-1 text-[12px] text-light-muted dark:text-dark-muted">
              Email terkirim ke {email}. Lanjutkan dengan magic link di bawah.
            </Text>
          </View>
        )}
      </Card>

      {step === "sent" || step === "pending" ? (
        <Card className="mt-4">
          <View className="flex-row items-center">
            <ShieldCheck color={palette.green} size={20} />
            <Text className="ml-2 flex-1 text-[15px] font-extrabold text-light-text dark:text-dark-text">
              Magic link
            </Text>
          </View>
          <Text className="my-2 text-[12px] leading-5 text-light-muted dark:text-dark-muted">
            Buka email dari Alight Motion, salin seluruh tautan, lalu tempel di sini. DockKey mengirim tautan itu ke
            layanan pemroses untuk diverifikasi.
          </Text>
          <TextInput
            value={magicLink}
            onChangeText={(value) => {
              setMagicLink(value);
              if (linkError) setLinkError(null);
            }}
            editable={!loading}
            autoCapitalize="none"
            autoCorrect={false}
            keyboardType="url"
            placeholder="https://..."
            placeholderTextColor={c.faint}
            className="rounded-control border bg-light-background px-4 text-sm text-light-text dark:bg-dark-elevated dark:text-dark-text"
            style={{ height: 52, borderColor: linkError ? palette.coral : c.border }}
          />
          {linkError ? <Text className="mt-2 text-[12px] font-semibold text-brand-coral">{linkError}</Text> : null}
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
            <Text className="text-sm font-bold text-brand-coral">Gunakan email lain</Text>
          </Pressable>
        </Card>
      ) : null}

      {step === "done" ? (
        <Card className="mt-4 items-center py-8">
          <View className="h-16 w-16 items-center justify-center rounded-full bg-brand-greenSoft">
            <CheckCircle2 color={palette.green} size={34} />
          </View>
          <Text className="mt-4 text-xl font-extrabold text-light-text dark:text-dark-text">Semua selesai</Text>
          <Text className="mt-2 text-center text-sm leading-6 text-light-muted dark:text-dark-muted">
            Magic link sudah diproses. DockKey tidak menyimpan informasi sesi layanan.
          </Text>
          <View className="mt-5 w-full">
            <PrimaryButton title="Buat permintaan baru" onPress={reset} />
          </View>
        </Card>
      ) : null}

      <View className="mt-4 flex-row items-start">
        <Sparkles color={c.faint} size={14} style={{ marginTop: 2 }} />
        <Text className="ml-2 flex-1 text-[11px] leading-5 text-light-muted dark:text-dark-muted">
          DockKey tidak meminta password email. Magic link bersifat pribadi; jangan bagikan kepada siapa pun.
        </Text>
      </View>
    </Screen>
  );
}
