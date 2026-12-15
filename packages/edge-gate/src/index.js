/**
 * @edge-tollbooth/edge-gate - Domain-agnostic Cloudflare Worker HTTP 402 AI crawler tollbooth
 * and stateless HMAC-SHA256 pass token primitives (Web Crypto API only, zero deps).
 */

import { timingSafeEqualStr } from "../../platform-core/src/auth.js";

const enc = new TextEncoder();
const dec = new TextDecoder();

export const PAY_PER_CRAWL_USD = 0.02;

export const PASS_TIERS = Object.freeze({
  builder_49: Object.freeze({
    id: "builder_49",
    slug: "builder",
    name: "Builder Pass",
    price_monthly_usd: 49,
    price_cents: 4900,
    token_prefix: "edge_builder_",
    commercial_ai_crawler_license: false,
    bulk_downloads: false,
  }),
  commercial_199: Object.freeze({
    id: "commercial_199",
    slug: "commercial",
    name: "Commercial Pass",
    price_monthly_usd: 199,
    price_cents: 19900,
    token_prefix: "edge_comm_",
    commercial_ai_crawler_license: true,
    bulk_downloads: true,
  }),
});

const SEO_INDEXER_RE =
  /\b(googlebot|bingbot|duckduckbot|slurp|yandexbot|baiduspider|applebot|facebookexternalhit|twitterbot|linkedinbot)\b/i;

const AI_SCRAPER_RE =
  /\b(gptbot|chatgpt-user|oai-searchbot|claudebot|claude-web|anthropic-ai|perplexitybot|ccbot|bytespider|amazonbot|meta-externalagent|diffbot|cohere-ai|youbot|scrapy)\b/i;

const usedReceiptNonces = new Set();

function b64urlEncode(bytes) {
  let bin = "";
  for (let i = 0; i < bytes.length; i += 1)
    bin += String.fromCharCode(bytes[i]);
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

function b64urlDecode(str) {
  const padded =
    str.replace(/-/g, "+").replace(/_/g, "/") +
    "=".repeat((4 - (str.length % 4)) % 4);
  const bin = atob(padded);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i += 1) out[i] = bin.charCodeAt(i);
  return out;
}

async function hmacSignB64(message, secret) {
  const key = await crypto.subtle.importKey(
    "raw",
    enc.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const sig = await crypto.subtle.sign("HMAC", key, enc.encode(message));
  return b64urlEncode(new Uint8Array(sig));
}

export function getTierConfig(idOrSlug) {
  const raw = String(idOrSlug || "")
    .trim()
    .toLowerCase();
  if (!raw) return null;
  if (raw === "builder_49" || raw === "builder") return PASS_TIERS.builder_49;
  if (raw === "commercial_199" || raw === "commercial" || raw === "pro") {
    return PASS_TIERS.commercial_199;
  }
  return null;
}

export async function mintPassToken({
  tierId = "builder_49",
  userId = "subscriber",
  customerEmail = null,
  subscriptionId = null,
  secret,
  ttlDays = 35,
} = {}) {
  const tier = getTierConfig(tierId);
  if (!tier) throw new Error(`Unknown tierId: ${tierId}`);
  const cleanSecret = String(secret || "").trim();
  if (!cleanSecret) throw new Error("Missing signing secret");

  const nowSec = Math.floor(Date.now() / 1000);
  const expSec = nowSec + Math.max(1, Number(ttlDays) || 35) * 86400;
  const payload = {
    v: 1,
    tier: tier.id,
    sub: String(userId || "subscriber"),
    email: customerEmail || null,
    sid: subscriptionId || null,
    iat: nowSec,
    exp: expSec,
  };
  const payloadB64 = b64urlEncode(enc.encode(JSON.stringify(payload)));
  const sigB64 = await hmacSignB64(payloadB64, cleanSecret);
  return {
    token: `${tier.token_prefix}${payloadB64}.${sigB64}`,
    tier_id: tier.id,
    expires_at: new Date(expSec * 1000).toISOString(),
  };
}

export async function validatePassToken(rawToken, { secret } = {}) {
  const cleanSecret = String(secret || "").trim();
  if (!cleanSecret) return { valid: false, reason: "missing_token_secret" };
  const token = String(rawToken || "").trim();
  if (!token) return { valid: false, reason: "missing_token" };

  const tier = Object.values(PASS_TIERS).find((t) =>
    token.startsWith(t.token_prefix),
  );
  if (!tier) return { valid: false, reason: "invalid_token_prefix" };

  const rest = token.slice(tier.token_prefix.length);
  const dotIdx = rest.indexOf(".");
  if (dotIdx <= 0 || dotIdx === rest.length - 1) {
    return { valid: false, reason: "malformed_token" };
  }
  const payloadB64 = rest.slice(0, dotIdx);
  const sigB64 = rest.slice(dotIdx + 1);

  const expectedSig = await hmacSignB64(payloadB64, cleanSecret);
  if (!timingSafeEqualStr(sigB64, expectedSig)) {
    return { valid: false, reason: "invalid_signature" };
  }

  let payload;
  try {
    payload = JSON.parse(dec.decode(b64urlDecode(payloadB64)));
  } catch {
    return { valid: false, reason: "corrupt_payload" };
  }

  const nowSec = Math.floor(Date.now() / 1000);
  if (!payload || typeof payload.exp !== "number" || payload.exp < nowSec) {
    return { valid: false, reason: "token_expired" };
  }
  if (payload.tier !== tier.id) {
    return { valid: false, reason: "tier_mismatch" };
  }

  return {
    valid: true,
    tier_id: tier.id,
    user_id: payload.sub || null,
    commercial_ai_crawler_license: tier.commercial_ai_crawler_license,
    bulk_downloads: tier.bulk_downloads,
    expires_at: new Date(payload.exp * 1000).toISOString(),
  };
}

export function mcpConfigForToken(passToken, host = "localhost") {
  const cleanHost = String(host || "localhost")
    .replace(/^https?:\/\//, "")
    .replace(/\/.*$/, "");
  return {
    mcpServers: {
      "edge-data": {
        url: `https://${cleanHost}/mcp`,
        headers: { Authorization: `Bearer ${passToken}` },
      },
    },
  };
}

export function extractPassToken(request) {
  const direct = (request.headers.get("x-pass-token") || "").trim();
  if (direct) return direct;

  const auth = (request.headers.get("authorization") || "").trim();
  if (auth.toLowerCase().startsWith("bearer ")) {
    const candidate = auth.slice(7).trim();
    if (
      Object.values(PASS_TIERS).some((t) =>
        candidate.startsWith(t.token_prefix),
      )
    ) {
      return candidate;
    }
  }

  try {
    const url = new URL(request.url);
    const q = (
      url.searchParams.get("pass_token") ||
      url.searchParams.get("key") ||
      ""
    ).trim();
    if (
      q &&
      Object.values(PASS_TIERS).some((t) => q.startsWith(t.token_prefix))
    ) {
      return q;
    }
  } catch {
    // Ignore invalid request URL
  }
  return "";
}

export function classifyCrawler(request) {
  const ua = request.headers.get("user-agent") || "";
  let hostname = "localhost";
  try {
    hostname = new URL(request.url).hostname || "localhost";
  } catch {
    // Keep default hostname
  }
  const aiMatch = AI_SCRAPER_RE.exec(ua);
  if (aiMatch) {
    return { category: "commercial_ai_scraper", bot: aiMatch[1], hostname };
  }
  const seoMatch = SEO_INDEXER_RE.exec(ua);
  if (seoMatch) {
    return { category: "seo_indexer", bot: seoMatch[1], hostname };
  }
  return { category: "human_or_client", bot: null, hostname };
}

export async function mintX402Receipt({ resource, secret, nonce } = {}) {
  const cleanSecret = String(secret || "").trim();
  if (!cleanSecret) throw new Error("Missing facilitator secret");
  const n = nonce || crypto.randomUUID();
  const payload = {
    r: String(resource || "/"),
    n,
    exp: Math.floor(Date.now() / 1000) + 300,
  };
  const payloadB64 = b64urlEncode(enc.encode(JSON.stringify(payload)));
  const sigB64 = await hmacSignB64(payloadB64, cleanSecret);
  return `x402_sig_${payloadB64}.${sigB64}`;
}

async function verifyX402Receipt(headerVal, { secret, pathname } = {}) {
  const cleanSecret = String(secret || "").trim();
  const raw = String(headerVal || "").trim();
  if (!cleanSecret || !raw.startsWith("x402_sig_")) {
    return { valid: false, reason: "invalid_or_unsigned_receipt" };
  }
  const rest = raw.slice("x402_sig_".length);
  const dotIdx = rest.indexOf(".");
  if (dotIdx <= 0 || dotIdx === rest.length - 1) {
    return { valid: false, reason: "malformed_receipt" };
  }
  const payloadB64 = rest.slice(0, dotIdx);
  const sigB64 = rest.slice(dotIdx + 1);
  const expected = await hmacSignB64(payloadB64, cleanSecret);
  if (!timingSafeEqualStr(sigB64, expected)) {
    return { valid: false, reason: "receipt_signature_mismatch" };
  }

  let payload;
  try {
    payload = JSON.parse(dec.decode(b64urlDecode(payloadB64)));
  } catch {
    return { valid: false, reason: "corrupt_receipt" };
  }
  if (!payload?.n || typeof payload.exp !== "number") {
    return { valid: false, reason: "invalid_receipt_fields" };
  }
  if (payload.exp < Math.floor(Date.now() / 1000)) {
    return { valid: false, reason: "receipt_expired" };
  }
  if (payload.r && pathname && payload.r !== pathname && payload.r !== "*") {
    return { valid: false, reason: "receipt_resource_mismatch" };
  }
  if (usedReceiptNonces.has(payload.n)) {
    return { valid: false, reason: "receipt_replay_blocked" };
  }
  usedReceiptNonces.add(payload.n);
  return { valid: true, nonce: payload.n };
}

export function build402Response(
  _request,
  crawler,
  { reason, env, siteHost } = {},
) {
  const host = siteHost || crawler?.hostname || "localhost";
  const payload = {
    error: "payment_required",
    status: 402,
    reason: reason || "commercial_ai_crawler_payment_required",
    bot: crawler?.bot || null,
    pricing: {
      pay_per_crawl_usd: PAY_PER_CRAWL_USD,
      commercial_pass_monthly_usd: PASS_TIERS.commercial_199.price_monthly_usd,
      checkout_url: env?.COMMERCIAL_CHECKOUT_URL || `https://${host}/pricing`,
    },
  };
  return new Response(JSON.stringify(payload, null, 2), {
    status: 402,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store",
      "x-payment-required": `x402; price=${PAY_PER_CRAWL_USD}; currency=USD`,
    },
  });
}

export async function withEdge402Tollbooth(request, env, nextHandler) {
  const crawler = classifyCrawler(request);
  if (crawler.category !== "commercial_ai_scraper") {
    return nextHandler();
  }

  const tokenSecret = String(
    env?.TOLLBOOTH_TOKEN_SECRET || env?.PASS_TOKEN_SECRET || "",
  ).trim();
  const rawPass = extractPassToken(request);
  if (rawPass) {
    const check = await validatePassToken(rawPass, { secret: tokenSecret });
    if (check.valid && check.commercial_ai_crawler_license) {
      return nextHandler();
    }
    return build402Response(request, crawler, {
      reason: check.valid
        ? "builder_pass_excludes_commercial_ai_crawling"
        : check.reason || "invalid_pass_token",
      env,
    });
  }

  const paymentHeader =
    request.headers.get("x-payment") ||
    request.headers.get("payment-signature");
  const facilitatorSecret = String(
    env?.X402_FACILITATOR_SECRET || tokenSecret,
  ).trim();
  if (paymentHeader && facilitatorSecret) {
    const pathname = new URL(request.url).pathname;
    const receipt = await verifyX402Receipt(paymentHeader, {
      secret: facilitatorSecret,
      pathname,
    });
    if (receipt.valid) {
      return nextHandler();
    }
    return build402Response(request, crawler, { reason: receipt.reason, env });
  }

  return build402Response(request, crawler, {
    reason: "unpaid_commercial_ai_scraper_blocked",
    env,
  });
}
