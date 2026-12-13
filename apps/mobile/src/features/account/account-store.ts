import * as SecureStore from "expo-secure-store";
import { create } from "zustand";
import {
  loadSession,
  requestLoginOtp,
  setAuthToken as applyToken,
  signInWithGoogle,
  signInWithOtp,
  signOutAccount,
  type AccountUser
} from "../../lib/api";

const TOKEN_KEY = "dockkey.account.token";

type State = {
  hydrated: boolean;
  token: string | null;
  user: AccountUser | null
  hydrate: () => Promise<void>;
  requestOtp: (email: string) => Promise<void>;
  signIn: (email: string, otp: string) => Promise<void>;
  signInWithGoogleToken: (idToken: string) => Promise<void>;
  signOut: () => Promise<void>;
};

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

  requestOtp: async (email) => {
    await requestLoginOtp(email.trim().toLowerCase());
  },

  signIn: async (email, otp) => {
    const { token, user } = await signInWithOtp(email.trim().toLowerCase(), otp.trim());
    applyToken(token);
    await SecureStore.setItemAsync(TOKEN_KEY, token);
    set({ token, user, hydrated: true });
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
