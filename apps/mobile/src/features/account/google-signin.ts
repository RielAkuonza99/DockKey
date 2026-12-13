/**
 * Native Google Sign-In wrapper.
 *
 * The module is loaded lazily so the app keeps working in Expo Go and in builds
 * that do not include it (the button is hidden when unavailable). Only the
 * public web client ID is passed to the SDK — no secret ever reaches the app.
 */
type GoogleSignInModule = typeof import("@react-native-google-signin/google-signin");

let cached: GoogleSignInModule | null | undefined;

async function load(): Promise<GoogleSignInModule | null> {
  if (cached !== undefined) return cached;
  try {
    cached = await import("@react-native-google-signin/google-signin");
  } catch {
    cached = null;
  }
  return cached;
}

export async function googleSignInSupported(): Promise<boolean> {
  return (await load()) !== null;
}

export class GoogleSignInError extends Error {
  constructor(message: string, public code?: string) {
    super(message);
    this.name = "GoogleSignInError";
  }
}

function mapError(error: unknown): GoogleSignInError {
  const code = typeof error === "object" && error !== null && "code" in error ? String((error as { code?: string }).code) : undefined;
  if (code === "SIGN_IN_CANCELLED" || code === "12501") return new GoogleSignInError("Masuk dengan Google dibatalkan.", code);
  if (code === "PLAY_SERVICES_NOT_AVAILABLE") {
    return new GoogleSignInError("Google Play Services tidak tersedia di perangkat ini.", code);
  }
  if (code === "10" || code === "DEVELOPER_ERROR") {
    return new GoogleSignInError(
      "Google menolak login: paket aplikasi/SHA-1 belum terdaftar di OAuth client Android.",
      code
    );
  }
  return new GoogleSignInError("Masuk dengan Google gagal. Coba lagi.", code);
}

/** Signs in and returns the Google ID token for the backend to verify. */
export async function requestGoogleIdToken(webClientId: string): Promise<string> {
  const module = await load();
  if (!module) throw new GoogleSignInError("Google Sign-In tidak tersedia di build ini.", "MODULE_MISSING");
  const { GoogleSignin } = module;
  try {
    GoogleSignin.configure({ webClientId, offlineAccess: false, scopes: ["profile", "email"] });
    await GoogleSignin.hasPlayServices({ showPlayServicesUpdateDialog: true });
    const result = (await GoogleSignin.signIn()) as
      | { idToken?: string | null; data?: { idToken?: string | null } }
      | null;
    const idToken = result?.data?.idToken ?? result?.idToken ?? null;
    if (!idToken) throw new GoogleSignInError("Google tidak mengirim ID token. Coba lagi.", "NO_ID_TOKEN");
    return idToken;
  } catch (error) {
    if (error instanceof GoogleSignInError) throw error;
    throw mapError(error);
  }
}
