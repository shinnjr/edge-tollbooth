/**
 * Canonical /api/v1/health response builder for Edge Workers.
 */
export function buildHealthResponse({
  service,
  version = "1.0.0",
  checks = {},
  extra = {},
  now = new Date().toISOString(),
}) {
  if (typeof service !== "string" || !service.trim()) {
    throw new TypeError("service name is required for health response");
  }

  const normalizedChecks = {};
  let allHealthy = true;
  for (const [name, status] of Object.entries(checks)) {
    if (typeof status === "boolean") {
      normalizedChecks[name] = { ok: status };
      if (!status) allHealthy = false;
    } else if (status && typeof status === "object") {
      const ok = Boolean(status.ok);
      normalizedChecks[name] = { ...status, ok };
      if (!ok) allHealthy = false;
    } else {
      normalizedChecks[name] = { ok: false };
      allHealthy = false;
    }
  }

  const body = {
    ok: allHealthy,
    service: service.trim(),
    version,
    timestamp: now,
    checks: normalizedChecks,
    ...extra,
  };

  return new Response(JSON.stringify(body, null, 2), {
    status: allHealthy ? 200 : 503,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store",
    },
  });
}
