import assert from "node:assert/strict";
import test from "node:test";
import {
  buildHealthResponse,
  buildPaymentRequiredResponse,
  execBatch,
  firstOrNull,
  getJson,
  normalizeR2Key,
  parseX402Header,
  putJson,
  queryWithRetry,
  timingSafeEqualStr,
  verifyApiKey,
  verifyStripeWebhookSignature,
} from "../src/index.js";

test("verifyApiKey validates bearer and x-api-key headers in constant time", () => {
  const secret = ["edge", "unit", "key", "9911"].join("_");
  assert.equal(timingSafeEqualStr(secret, secret), true);
  assert.equal(timingSafeEqualStr(secret, secret + "x"), false);

  const reqBearer = new Request("https://example.com/api", {
    headers: { authorization: `Bearer ${secret}` },
  });
  assert.deepEqual(verifyApiKey(reqBearer, secret), { ok: true });

  const reqX = new Request("https://example.com/api", {
    headers: { "x-api-key": secret },
  });
  assert.deepEqual(verifyApiKey(reqX, secret), { ok: true });

  const reqBad = new Request("https://example.com/api", {
    headers: { "x-api-key": "wrong-key" },
  });
  assert.deepEqual(verifyApiKey(reqBad, secret), {
    ok: false,
    reason: "invalid_key",
  });
});

test("verifyStripeWebhookSignature validates valid HMAC and rejects stale/tampered headers", async () => {
  const secret = ["whsec", "unit", "test", "secret"].join("_");
  const body = JSON.stringify({
    id: "evt_123",
    type: "checkout.session.completed",
  });
  const ts = 1795500000;
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey(
    "raw",
    enc.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const mac = await crypto.subtle.sign(
    "HMAC",
    key,
    enc.encode(`${ts}.${body}`),
  );
  const hex = Array.from(new Uint8Array(mac))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");

  const okRes = await verifyStripeWebhookSignature(
    body,
    `t=${ts},v1=${hex}`,
    secret,
    {
      nowSeconds: ts + 10,
    },
  );
  assert.equal(okRes.ok, true);

  const staleRes = await verifyStripeWebhookSignature(
    body,
    `t=${ts},v1=${hex}`,
    secret,
    {
      nowSeconds: ts + 600,
    },
  );
  assert.equal(staleRes.ok, false);
  assert.equal(staleRes.reason, "timestamp_out_of_tolerance");

  const tamperedRes = await verifyStripeWebhookSignature(
    body + " ",
    `t=${ts},v1=${hex}`,
    secret,
    {
      nowSeconds: ts + 10,
    },
  );
  assert.equal(tamperedRes.ok, false);
  assert.equal(tamperedRes.reason, "signature_mismatch");
});

test("x402 header parsing and 402 response formatting", async () => {
  const payload = { scheme: "exact", network: "base", txHash: "0xabc123" };
  const encoded = btoa(JSON.stringify(payload));
  const parsed = parseX402Header(encoded);
  assert.equal(parsed.ok, true);
  assert.equal(parsed.payment.network, "base");

  assert.equal(parseX402Header("not-valid-base64").ok, false);

  const res = buildPaymentRequiredResponse({
    resource: "/api/v1/feed",
    amountUsd: 0.05,
    payTo: "0x1111",
  });
  assert.equal(res.status, 402);
  const json = await res.json();
  assert.equal(json.x402Version, 1);
  assert.equal(json.accepts[0].maxAmountUsd, 0.05);
});

test("D1 queryWithRetry retries transient failures and stops on permanent SQL error", async () => {
  let attempts = 0;
  const mockDb = {
    prepare(sql) {
      return {
        bind(...args) {
          return {
            async all() {
              attempts += 1;
              if (attempts < 3) {
                throw new Error("SQLITE_BUSY: database is locked");
              }
              return { results: [{ sql, args, ok: true }] };
            },
          };
        },
      };
    },
    async batch(stmts) {
      return stmts.map(() => ({ success: true }));
    },
  };

  const row = await firstOrNull(mockDb, "SELECT ? AS id", [42], {
    maxAttempts: 3,
    baseDelayMs: 1,
    sleepFn: async () => {},
  });
  assert.equal(attempts, 3);
  assert.equal(row.ok, true);

  const batchRes = await execBatch(mockDb, [{ sql: "SELECT 1", params: [] }]);
  assert.equal(batchRes.length, 1);

  let permAttempts = 0;
  const badDb = {
    prepare() {
      return {
        async all() {
          permAttempts += 1;
          throw new Error("no such table: missing_tbl");
        },
      };
    },
  };
  await assert.rejects(
    () =>
      queryWithRetry(badDb, "SELECT * FROM missing_tbl", [], {
        maxAttempts: 3,
        sleepFn: async () => {},
      }),
    /no such table/,
  );
  assert.equal(permAttempts, 1);
});

test("R2 helpers normalize safe keys and reject traversal", async () => {
  assert.equal(
    normalizeR2Key("/reports/2026/summary.json"),
    "reports/2026/summary.json",
  );
  assert.throws(() => normalizeR2Key("../secret.json"), /Invalid R2 key/);
  assert.throws(() => normalizeR2Key("foo//bar.json"), /Invalid R2 key/);

  const store = new Map();
  const mockBucket = {
    async put(key, body) {
      store.set(key, body);
    },
    async get(key) {
      const body = store.get(key);
      if (!body) return null;
      return {
        async json() {
          return JSON.parse(body);
        },
        async text() {
          return body;
        },
      };
    },
  };
  await putJson(mockBucket, "/snapshots/latest.json", { count: 7 });
  const loaded = await getJson(mockBucket, "snapshots/latest.json");
  assert.deepEqual(loaded, { count: 7 });
});

test("buildHealthResponse returns 200 when healthy and 503 when degraded", async () => {
  const okRes = buildHealthResponse({
    service: "sample-worker",
    checks: { d1: true, r2: { ok: true, latencyMs: 4 } },
    extra: { mode: "paper" },
  });
  assert.equal(okRes.status, 200);
  const okBody = await okRes.json();
  assert.equal(okBody.ok, true);
  assert.equal(okBody.service, "sample-worker");

  const badRes = buildHealthResponse({
    service: "sample-worker",
    checks: { d1: true, upstream: false },
  });
  assert.equal(badRes.status, 503);
  const badBody = await badRes.json();
  assert.equal(badBody.ok, false);
});
