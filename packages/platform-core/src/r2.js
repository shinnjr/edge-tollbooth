/**
 * Normalize an R2 object key and reject traversal or null-byte segments.
 */
export function normalizeR2Key(rawKey) {
  if (typeof rawKey !== "string" || !rawKey.trim()) {
    throw new TypeError("Non-empty R2 object key required");
  }
  if (rawKey.includes("\0")) {
    throw new Error("Invalid R2 key: null byte rejected");
  }
  const cleaned = rawKey.replace(/^\/+/, "").trim();
  const segments = cleaned.split("/");
  if (segments.some((seg) => !seg || seg === "." || seg === "..")) {
    throw new Error(`Invalid R2 key path segment: ${rawKey}`);
  }
  return segments.join("/");
}

export async function putJson(bucket, rawKey, payload, customMetadata = {}) {
  if (!bucket || typeof bucket.put !== "function") {
    throw new TypeError("Valid R2 bucket binding required");
  }
  const key = normalizeR2Key(rawKey);
  const body = JSON.stringify(payload);
  await bucket.put(key, body, {
    httpMetadata: { contentType: "application/json; charset=utf-8" },
    customMetadata,
  });
  return { key, bytes: body.length };
}

export async function getJson(bucket, rawKey) {
  if (!bucket || typeof bucket.get !== "function") {
    throw new TypeError("Valid R2 bucket binding required");
  }
  const key = normalizeR2Key(rawKey);
  const obj = await bucket.get(key);
  if (!obj) return null;
  if (typeof obj.json === "function") {
    return obj.json();
  }
  const text = await obj.text();
  return JSON.parse(text);
}

export async function headObject(bucket, rawKey) {
  if (!bucket || typeof bucket.head !== "function") {
    throw new TypeError("Valid R2 bucket binding required");
  }
  const key = normalizeR2Key(rawKey);
  return bucket.head(key);
}
