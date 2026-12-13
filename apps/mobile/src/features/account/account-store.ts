import * as SecureStore from "expo-secure-store";
import { create } from "zustand";
import {
  loadSession,
  setAuthToken as applyToken,
  signInWithGoogle,
  signOutAccount,
  type AccountUser
} from "../../lib/api";

const TOKEN_KEY = "dockkey.account.token";

type State = {
  hydrated: boolean;
  token: string | null;
  user: AccountUser | null
  hydrate: () => Promise<void>;
  signInWithGoogleToken: (idToken: string) => Promise<void>;
  signOut: () => Promise<void>;
};

/**
 * The Android app signs in with Google only. Email OTP stays on the web admin
 * dashboard, so no OTP code path ships inside the app bundle.
 */
export const useAccountStore = create<State>((set, get) => ({
  hydrated: false,
  token: null,
  user: null,

  hydrate: async () => {
    if (get().hydrated) return;
    try {
      const token = await SecureStore.getItemAsync(TOKEN_KEY);
      if (!token) {
        set({ hydrated: true, token: null, user: null });
        return;
      }
      applyToken(token);
      const user = await loadSession(token);
      set({ hydrated: true, token, user });
    } catch {
      applyToken(null);
      await SecureStore.deleteItemAsync(TOKEN_KEY).catch(() => undefined);
      set({ hydrated: true, token: null, user: null });
    }
  },

  signInWithGoogleToken: async (idToken) => {
    const { token, user } = await signInWithGoogle(idToken);
    applyToken(token);
    await SecureStore.setItemAsync(TOKEN_KEY, token);
    set({ token, user, hydrated: true });
  },

  signOut: async () => {
    const token = get().token;
    if (token) await signOutAccount(token);
    applyToken(null);
    await SecureStore.deleteItemAsync(TOKEN_KEY).catch(() => undefined);
    set({ token: null, user: null, hydrated: true });
  }
}));
