const TRANSIENT_ERROR_PATTERN =
  /SQLITE_BUSY|SQLITE_LOCKED|D1_ERROR|network|reset|timeout|temporarily unavailable/i;

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export function isTransientD1Error(err) {
  const message =
    err && typeof err.message === "string" ? err.message : String(err || "");
  return TRANSIENT_ERROR_PATTERN.test(message);
}

/**
 * Execute a parameterized D1 query with exponential backoff on transient faults.
 */
export async function queryWithRetry(
  db,
  sql,
  params = [],
  { maxAttempts = 3, baseDelayMs = 25, sleepFn = sleep } = {},
) {
  if (!db || typeof db.prepare !== "function") {
    throw new TypeError("Valid D1 database binding required");
  }
  if (typeof sql !== "string" || !sql.trim()) {
    throw new TypeError("Non-empty SQL query string required");
  }

  let lastErr;
  for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
    try {
      let stmt = db.prepare(sql);
      if (Array.isArray(params) && params.length > 0) {
        stmt = stmt.bind(...params);
      }
      return await stmt.all();
    } catch (err) {
      lastErr = err;
      if (attempt >= maxAttempts || !isTransientD1Error(err)) {
        throw err;
      }
      await sleepFn(baseDelayMs * 2 ** (attempt - 1));
    }
  }
  throw lastErr;
}

export async function firstOrNull(db, sql, params = [], opts = {}) {
  const result = await queryWithRetry(db, sql, params, opts);
  const rows = result && Array.isArray(result.results) ? result.results : [];
  return rows.length > 0 ? rows[0] : null;
}

export async function execBatch(db, statements) {
  if (!db || typeof db.batch !== "function") {
    throw new TypeError("Valid D1 database binding with batch() required");
  }
  if (!Array.isArray(statements) || statements.length === 0) {
    return [];
  }
  const prepared = statements.map(({ sql, params = [] }) => {
    let stmt = db.prepare(sql);
    if (Array.isArray(params) && params.length > 0) {
      stmt = stmt.bind(...params);
    }
    return stmt;
  });
  return db.batch(prepared);
}
