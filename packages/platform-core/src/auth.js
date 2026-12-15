const textEncoder = new TextEncoder();

/**
 * Constant-time UTF-8 string comparison to prevent timing side channels.
 */
export function timingSafeEqualStr(a, b) {
  if (typeof a !== "string" || typeof b !== "string") return false;
  const bufA = textEncoder.encode(a);
  const bufB = textEncoder.encode(b);
  const maxLen = Math.max(bufA.length, bufB.length);
  let diff = bufA.length ^ bufB.length;
  for (let i = 0; i < maxLen; i += 1) {
    const byteA = i < bufA.length ? bufA[i] : 0;
    const byteB = i < bufB.length ? bufB[i] : 0;
    diff |= byteA ^ byteB;
  }
  return diff === 0;
}

/**
 * Extract bearer or x-api-key header and verify against expected secret.
 */
export function extractApiKey(request) {
  const auth = request.headers.get("authorization") || "";
  if (auth.toLowerCase().startsWith("bearer ")) {
    return auth.slice(7).trim();
  }
  const direct = request.headers.get("x-api-key") || "";
  return direct.trim();
}

export function verifyApiKey(request, expectedKey) {
  if (!expectedKey || typeof expectedKey !== "string") {
    return { ok: false, reason: "missing_server_key" };
  }
  const presented = extractApiKey(request);
  if (!presented) {
    return { ok: false, reason: "missing_client_key" };
  }
  if (!timingSafeEqualStr(presented, expectedKey)) {
    return { ok: false, reason: "invalid_key" };
  }
  return { ok: true };
}

function bytesToHex(bytes) {
  let out = "";
  for (const byte of bytes) {
    out += byte.toString(16).padStart(2, "0");
  }
  return out;
}

/**
 * Verify Stripe-Signature header using Web Crypto HMAC-SHA256.
 */
export async function verifyStripeWebhookSignature(
  rawBody,
  signatureHeader,
  webhookSecret,
  { toleranceSeconds = 300, nowSeconds = Math.floor(Date.now() / 1000) } = {},
) {
  if (typeof rawBody !== "string" || !signatureHeader || !webhookSecret) {
    return { ok: false, reason: "missing_parameters" };
  }

  const parts = {};
  const v1Signatures = [];
  for (const segment of signatureHeader.split(",")) {
    const idx = segment.indexOf("=");
    if (idx <= 0) continue;
    const k = segment.slice(0, idx).trim();
    const v = segment.slice(idx + 1).trim();
    if (k === "v1") {
      v1Signatures.push(v);
    } else {
      parts[k] = v;
    }
  }

  const ts = Number(parts.t);
  if (!Number.isFinite(ts) || v1Signatures.length === 0) {
    return { ok: false, reason: "malformed_signature_header" };
  }
  if (Math.abs(nowSeconds - ts) > toleranceSeconds) {
    return { ok: false, reason: "timestamp_out_of_tolerance" };
  }

  const key = await crypto.subtle.importKey(
    "raw",
    textEncoder.encode(webhookSecret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const signedPayload = `${ts}.${rawBody}`;
  const mac = await crypto.subtle.sign(
    "HMAC",
    key,
    textEncoder.encode(signedPayload),
  );
  const expectedHex = bytesToHex(new Uint8Array(mac));

  const matched = v1Signatures.some((sig) =>
    timingSafeEqualStr(sig.toLowerCase(), expectedHex),
  );
  return matched
    ? { ok: true, timestamp: ts }
    : { ok: false, reason: "signature_mismatch" };
}

/**
 * Parse and validate an x402 payment header (JSON or base64-encoded JSON).
 */
export function parseX402Header(headerValue) {
  if (typeof headerValue !== "string" || !headerValue.trim()) {
    return { ok: false, reason: "missing_x402_header" };
  }
  const trimmed = headerValue.trim();
  let parsed = null;
  try {
    if (trimmed.startsWith("{")) {
      parsed = JSON.parse(trimmed);
    } else {
      const decoded = atob(trimmed);
      parsed = JSON.parse(decoded);
    }
  } catch {
    return { ok: false, reason: "invalid_x402_encoding" };
  }

  if (!parsed || typeof parsed !== "object") {
    return { ok: false, reason: "invalid_x402_payload" };
  }
  const scheme = typeof parsed.scheme === "string" ? parsed.scheme : "";
  const network = typeof parsed.network === "string" ? parsed.network : "";
  const txRef =
    typeof parsed.txHash === "string"
      ? parsed.txHash
      : typeof parsed.payload === "string"
        ? parsed.payload
        : "";
  if (!scheme || !network || !txRef) {
    return { ok: false, reason: "incomplete_x402_fields" };
  }
  return { ok: true, payment: parsed };
}

export function buildPaymentRequiredResponse({
  resource,
  amountUsd,
  network = "base",
  payTo,
  description = "Payment required",
}) {
  const requirement = {
    x402Version: 1,
    accepts: [
      {
        scheme: "exact",
        network,
        maxAmountUsd: Number(amountUsd),
        resource,
        payTo,
        description,
      },
    ],
  };
  return new Response(JSON.stringify(requirement, null, 2), {
    status: 402,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store",
      "x-payment-required": "x402",
    },
  });
}
