/**
 * DOKU Checkout (SNAP-style HMAC-SHA256 signature).
 *
 * Production-ready integration: it works unchanged once the merchant account
 * is active and DOKU_CLIENT_ID / DOKU_SECRET_KEY are set. When credentials are
 * absent the endpoints respond 503 instead of pretending a payment happened.
 *
 * Docs: https://docs.doku.com/en/integration/checkout
 */
import { createHash, createHmac } from "node:crypto";

export type DokuCredentials = { clientId: string; secretKey: string; baseUrl: string };

export type DokuCheckoutInput = {
  invoiceNumber: string;
  amountIdr: number;
  paymentDueMinutes?: number;
  customerName: string;
  customerEmail: string;
  callbackUrl: string;
  redirectUrl?: string;
  lineItemName: string;
};

export type DokuCheckoutResult = { invoiceNumber: string; paymentUrl: string; expiresAt: string };

function digest(value: string): string {
  return createHash("sha256").update(value, "utf8").digest("base64");
}

/**
 * Signature used by DOKU Checkout:
 *   Digest = Base64(SHA256(rawBody))
 *   HMAC   = Base64(HMAC-SHA256(ClientId + RequestId + RequestTimestamp + RequestTarget + Digest, SecretKey))
 *   Header = "Client " + ClientId + ":" + HMAC
 */
export function buildDokuHeaders(input: {
  clientId: string;
  secretKey: string;
  rawBody: string;
  requestId: string;
  timestamp: string;
  target: string;
}): Record<string, string> {
  const component = digest(input.rawBody);
  return {
    "Client-Id": input.clientId,
    "Request-Id": input.requestId,
    "Request-Timestamp": input.timestamp,
    "Request-Target": input.target,
    Signature: buildDokuSignature(input),
    Digest: component
  };
}

export async function createCheckout(credentials: DokuCredentials, input: DokuCheckoutInput): Promise<DokuCheckoutResult> {
  const target = "/checkout/v1/payment";
  const now = new Date();
  const timestamp = now.toISOString().replace(/\.\d{3}Z$/, "Z");
  const requestId = crypto.randomUUID();
  const dueMinutes = input.paymentDueMinutes ?? 60;
  const expiresAt = new Date(now.getTime() + dueMinutes * 60_000).toISOString();

  const body = {
    order: {
      amount: input.amountIdr,
      invoice_number: input.invoiceNumber,
      currency: "IDR",
      callback_url: input.callbackUrl,
      line_items: [{ name: input.lineItemName, price: input.amountIdr, quantity: 1 }]
    },
    payment: { payment_due_date: dueMinutes },
    customer: {
      name: input.customerName,
      email: input.customerEmail
    }
  };
  if (input.redirectUrl) {
    (body.order as Record<string, unknown>).redirect_url = input.redirectUrl;
  }

  const rawBody = JSON.stringify(body);
  const headers = buildDokuHeaders({
    clientId: credentials.clientId,
    secretKey: credentials.secretKey,
    rawBody,
    requestId,
    timestamp,
    target
  });

  const response = await fetch(`${credentials.baseUrl.replace(/\/+$/, "")}${target}`, {
    method: "POST",
    headers: { ...headers, "Content-Type": "application/json" },
    body: rawBody
  });

  const text = await response.text();
  if (!response.ok) {
    throw new Error(`DOKU checkout failed (${response.status}): ${text.slice(0, 300)}`);
  }

  let parsed: { response?: { payment?: { url?: string } }; payment?: { url?: string } };
  try {
    parsed = JSON.parse(text);
  } catch {
    throw new Error("DOKU checkout returned an invalid response.");
  }
  const paymentUrl = parsed.response?.payment?.url ?? parsed.payment?.url;
  if (!paymentUrl) throw new Error("DOKU checkout did not return a payment URL.");

  return { invoiceNumber: input.invoiceNumber, paymentUrl, expiresAt };
}

/**
 * Verifies a DOKU payment notification. DOKU signs the raw notification body:
 *   Signature = "HMACSHA256=" + Base64(HMAC-SHA256(secret, stringToSign))
 * where stringToSign is Client-Id, Request-Id, Request-Timestamp,
 * Request-Target and Digest (Base64 SHA-256 of the body) joined by "\n".
 */
export function verifyNotification(input: {
  secretKey: string;
  rawBody: string;
  clientId: string;
  signatureHeader: string | undefined;
  clientIdHeader: string | undefined;
  requestIdHeader: string | undefined;
  timestampHeader: string | undefined;
  target: string;
}): boolean {
  if (!input.signatureHeader || !input.clientIdHeader) return false;
  if (input.clientIdHeader !== input.clientId) return false;
  if (!input.requestIdHeader || !input.timestampHeader) return false;
  const expected = buildDokuSignature({
    clientId: input.clientId,
    secretKey: input.secretKey,
    rawBody: input.rawBody,
    requestId: input.requestIdHeader,
    timestamp: input.timestampHeader,
    target: input.target
  });
  const provided = input.signatureHeader.trim();
  return expected.length === provided.length && timingSafeEqual(expected, provided);
}

/** Computes the DOKU `Signature` header value for a request or notification. */
export function buildDokuSignature(input: {
  clientId: string;
  secretKey: string;
  rawBody: string;
  requestId: string;
  timestamp: string;
  target: string;
}): string {
  const component = digest(input.rawBody);
  const stringToSign = `Client-Id:${input.clientId}\nRequest-Id:${input.requestId}\nRequest-Timestamp:${input.timestamp}\nRequest-Target:${input.target}\nDigest:${component}`;
  const signature = createHmac("sha256", input.secretKey).update(stringToSign, "utf8").digest("base64");
  return `HMACSHA256=${signature}`;
}

function timingSafeEqual(a: string, b: string): boolean {
  let diff = a.length === b.length ? 0 : 1;
  const length = Math.min(a.length, b.length);
  for (let i = 0; i < length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

/** Maps a DOKU transaction status to DockKey's payment states. */
export function mapDokuStatus(status: string): "paid" | "pending" | "failed" | "refunded" {
  switch (status.toUpperCase()) {
    case "SUCCESS":
      return "paid";
    case "REFUND":
    case "REFUNDED":
      return "refunded";
    case "FAILED":
    case "CANCELLED":
    case "EXPIRED":
      return "failed";
    default:
      return "pending";
  }
}
