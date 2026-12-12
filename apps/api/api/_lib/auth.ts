import { betterAuth } from "better-auth";
import { drizzleAdapter } from "@better-auth/drizzle-adapter";
import { emailOTP, admin, bearer } from "better-auth/plugins";import { getDatabase } from "@dockkey/db";
import { getConfig } from "./config.js";
import { sendOtpEmail } from "./email.js";

let cached: ReturnType<typeof createAuth> | undefined;

export function adminEmails(env: NodeJS.ProcessEnv = process.env): string[] {
  return (env.ADMIN_EMAILS ?? "rielakuonza3@gmail.com")
    .split(",")
    .map((value) => value.trim().toLowerCase())
    .filter(Boolean);
}

export function isAdminEmail(email: string, env: NodeJS.ProcessEnv = process.env): boolean {
  return adminEmails(env).includes(email.trim().toLowerCase());
}

function createAuth() {
  const config = getConfig();
  const db = getDatabase();
  if (!db) throw new Error("DATABASE_URL is required for authentication.");
  if (!config.BETTER_AUTH_SECRET) throw new Error("BETTER_AUTH_SECRET is required for authentication.");

  return betterAuth({
    appName: "DockKey",
    secret: config.BETTER_AUTH_SECRET,
    baseURL: config.BETTER_AUTH_URL || undefined,
    basePath: "/api/auth",
    trustedOrigins: [config.DOCKKEY_APP_ORIGIN, "https://support.dockkey.web.id", "https://www.dockkey.web.id", "https://dockkey.web.id"].filter(Boolean),
    database: drizzleAdapter(db, { provider: "pg" }),
    advanced: {
      // The admin surface runs on DockWeb (dockkey.web.id), a different site
      // from the API, so session cookies must be sent cross-site.
      defaultCookieAttributes: {
        httpOnly: true,
        secure: true,
        sameSite: "none",
        path: "/"
      }
    },
    session: {
      expiresIn: 60 * 60 * 24 * 7,
      updateAge: 60 * 60 * 24,
      cookieCache: { enabled: false }
    },
    user: {
      additionalFields: {
        role: { type: "string", required: false, defaultValue: "user", input: false }
      }
    },
    rateLimit: {
      enabled: true,
      window: 60,
      max: 30,
      customRules: {
        "/email-otp/send-verification-otp": { window: 60, max: 3 },
        "/email-otp/check-verification-otp": { window: 60, max: 10 },
        "/sign-in/email-otp": { window: 60, max: 5 }
      }
    },
    plugins: [
      emailOTP({
        otpLength: 6,
        expiresIn: config.OTP_EXPIRES_SECONDS,
        allowedAttempts: config.OTP_MAX_ATTEMPTS,
        storeOTP: "hashed",
        sendVerificationOTP: async ({ email, otp, type }) => {
          // Any user can request a sign-in code; the emailOTP plugin applies a
          // 3/minute rate limit per IP. Admin access is still restricted by the
          // administrator allow-list and the `role` check on protected routes.
          await sendOtpEmail({ to: email, otp, type });
        }
      }),
      admin({ adminRoles: ["admin"], defaultRole: "user" }),
      // Lets the mobile app send the session token as `Authorization: Bearer`
      // instead of relying on cookies.
      bearer()
    ],
    databaseHooks: {
      user: {
        create: {
          before: async (newUser) => {
            // The allow-listed administrator is created with the admin role the
            // first time they sign in with an OTP; everyone else is a normal user.
            const role = isAdminEmail(String(newUser.email ?? "")) ? "admin" : "user";
            return { data: { ...newUser, role } };
          }
        }
      }
    }
  });
}

/** Returns the Better Auth instance, or throws when auth is not configured. */
export function getAuth() {
  if (!cached) cached = createAuth();
  return cached;
}

export function resetAuthCache() {
  cached = undefined;
}

export type Auth = ReturnType<typeof createAuth>;
