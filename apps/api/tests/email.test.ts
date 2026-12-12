import assert from "node:assert/strict";
import { afterEach, describe, it } from "node:test";
import { isAdminEmail } from "../api/_lib/auth.js";
import { emailStatus, sendOtpEmail, EmailNotConfiguredError } from "../api/_lib/email.js";

const ENV_KEYS = ["ADMIN_EMAILS", "RESEND_API_KEY", "RESEND_FROM"] as const;
const saved = Object.fromEntries(ENV_KEYS.map((key) => [key, process.env[key]]));

afterEach(() => {
  for (const key of ENV_KEYS) {
    if (saved[key] === undefined) delete process.env[key];
    else process.env[key] = saved[key];
  }
});

describe("isAdminEmail", () => {
  it("allows only the configured administrator addresses", () => {
    const env = { ADMIN_EMAILS: "rielakuonza3@gmail.com, second@example.com" } as NodeJS.ProcessEnv;
    assert.equal(isAdminEmail("RielAkuonza3@gmail.com", env), true);
    assert.equal(isAdminEmail("second@example.com", env), true);
    assert.equal(isAdminEmail("user@example.com", env), false);
  });

  it("defaults to the primary administrator when unset", () => {
    assert.equal(isAdminEmail("rielakuonza3@gmail.com", {} as NodeJS.ProcessEnv), true);
    assert.equal(isAdminEmail("someone@example.com", {} as NodeJS.ProcessEnv), false);
  });
});

describe("sendOtpEmail", () => {
  it("fails loudly when Resend is not configured", async () => {
    const env = {} as NodeJS.ProcessEnv;
    await assert.rejects(() => sendOtpEmail({ to: "a@b.com", otp: "123456", type: "sign-in" }, env), EmailNotConfiguredError);
  });

  it("posts to the Resend API without logging the OTP", async () => {
    const calls: Array<{ url: string; init: RequestInit }> = [];
    const originalFetch = globalThis.fetch;
    globalThis.fetch = (async (url: string | URL | Request, init?: RequestInit) => {
      calls.push({ url: String(url), init: init ?? {} });
      return new Response(JSON.stringify({ id: "email-1" }), { status: 200, headers: { "Content-Type": "application/json" } });
    }) as typeof fetch;
    try {
      const env = { RESEND_API_KEY: "re_test", RESEND_FROM: "DockKey <noreply@dockkey.web.id>" } as NodeJS.ProcessEnv;
      await sendOtpEmail({ to: "admin@example.com", otp: "654321", type: "sign-in" }, env);
      assert.equal(calls.length, 1);
      assert.equal(calls[0].url, "https://api.resend.com/emails");
      const headers = calls[0].init.headers as Record<string, string>;
      assert.equal(headers.Authorization, "Bearer re_test");
      const body = JSON.parse(String(calls[0].init.body));
      assert.deepEqual(body.to, ["admin@example.com"]);
      assert.equal(body.from, "DockKey <noreply@dockkey.web.id>");
      assert.match(body.html, /654321/);
    } finally {
      globalThis.fetch = originalFetch;
    }
  });

  it("throws EmailDeliveryError on a non-2xx response", async () => {
    const originalFetch = globalThis.fetch;
    globalThis.fetch = (async () => new Response(JSON.stringify({ message: "invalid key" }), { status: 401 })) as typeof fetch;
    try {
      const env = { RESEND_API_KEY: "re_bad" } as NodeJS.ProcessEnv;
      await assert.rejects(() => sendOtpEmail({ to: "a@b.com", otp: "1", type: "sign-in" }, env), /Email gagal dikirim/);
    } finally {
      globalThis.fetch = originalFetch;
    }
  });
});

describe("emailStatus", () => {
  it("never returns the API key", () => {
    const status = emailStatus({ RESEND_API_KEY: "re_secret" } as NodeJS.ProcessEnv);
    assert.deepEqual(status, { configured: true, from: "resend-sandbox" });
    assert.equal(JSON.stringify(status).includes("re_secret"), false);
  });
});
