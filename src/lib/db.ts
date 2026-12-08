import { rootCertificates } from "node:tls";
import postgres from "postgres";
import { waitUntil } from "@vercel/functions";

declare global {
  var __dragonUpSql: ReturnType<typeof postgres> | undefined;
}

const serverless = !!process.env.VERCEL;

/**
 * Supabase pooler, same host, two ports:
 * - 5432 session mode (used): one Postgres backend per client connection, prepared statements work,
 *   capped at the project's pool_size (15 client connections in total).
 * - 6543 transaction mode: postgres.js sends each parametrised query as Parse/Describe/Flush and then
 *   Bind/Execute in a second round trip. Supavisor wedges on that split from Vercel (same region,
 *   very low latency): those queries never answer and the page hangs. Only via DB_POOL_MODE=transaction.
 *
 * Use the pooler URL (…pooler.supabase.com) on Vercel: the direct db.<ref>.supabase.co host is
 * IPv6-only and Vercel functions can't reach it.
 */
// Supabase production root (prod-ca-2021.crt), scoped to Supabase database hosts.
const supabaseRoot = `-----BEGIN CERTIFICATE-----
MIIDxDCCAqygAwIBAgIUbLxMod62P2ktCiAkxnKJwtE9VPYwDQYJKoZIhvcNAQEL
BQAwazELMAkGA1UEBhMCVVMxEDAOBgNVBAgMB0RlbHdhcmUxEzARBgNVBAcMCk5l
dyBDYXN0bGUxFTATBgNVBAoMDFN1cGFiYXNlIEluYzEeMBwGA1UEAwwVU3VwYWJh
c2UgUm9vdCAyMDIxIENBMB4XDTIxMDQyODEwNTY1M1oXDTMxMDQyNjEwNTY1M1ow
azELMAkGA1UEBhMCVVMxEDAOBgNVBAgMB0RlbHdhcmUxEzARBgNVBAcMCk5ldyBD
YXN0bGUxFTATBgNVBAoMDFN1cGFiYXNlIEluYzEeMBwGA1UEAwwVU3VwYWJhc2Ug
Um9vdCAyMDIxIENBMIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIBCgKCAQEAqQXW
QyHOB+qR2GJobCq/CBmQ40G0oDmCC3mzVnn8sv4XNeWtE5XcEL0uVih7Jo4Dkx1Q
DmGHBH1zDfgs2qXiLb6xpw/CKQPypZW1JssOTMIfQppNQ87K75Ya0p25Y3ePS2t2
GtvHxNjUV6kjOZjEn2yWEcBdpOVCUYBVFBNMB4YBHkNRDa/+S4uywAoaTWnCJLUi
cvTlHmMw6xSQQn1UfRQHk50DMCEJ7Cy1RxrZJrkXXRP3LqQL2ijJ6F4yMfh+Gyb4
O4XajoVj/+R4GwywKYrrS8PrSNtwxr5StlQO8zIQUSMiq26wM8mgELFlS/32Uclt
NaQ1xBRizkzpZct9DwIDAQABo2AwXjALBgNVHQ8EBAMCAQYwHQYDVR0OBBYEFKjX
uXY32CztkhImng4yJNUtaUYsMB8GA1UdIwQYMBaAFKjXuXY32CztkhImng4yJNUt
aUYsMA8GA1UdEwEB/wQFMAMBAf8wDQYJKoZIhvcNAQELBQADggEBAB8spzNn+4VU
tVxbdMaX+39Z50sc7uATmus16jmmHjhIHz+l/9GlJ5KqAMOx26mPZgfzG7oneL2b
VW+WgYUkTT3XEPFWnTp2RJwQao8/tYPXWEJDc0WVQHrpmnWOFKU/d3MqBgBm5y+6
jB81TU/RG2rVerPDWP+1MMcNNy0491CTL5XQZ7JfDJJ9CCmXSdtTl4uUQnSuv/Qx
Cea13BX2ZgJc7Au30vihLhub52De4P/4gonKsNHYdbWjg7OWKwNv/zitGDVDB9Y2
CMTyZKG3XEu5Ghl1LEnI3QmEKsqaCLv12BnVjbkSeZsMnevJPs1Ye6TjjJwdik5P
o/bKiIz+Fq8=
-----END CERTIFICATE-----`;

export function databaseUrl() {
  return process.env.POSTGRES_URL || process.env.DATABASE_URL || process.env.POSTGRES_PRISMA_URL ||
    process.env.POSTGRES_URL_NON_POOLING || process.env.DIRECT_URL;
}

function resolveUrl() {
  const raw = databaseUrl();
  if (!raw) throw new Error("DATABASE_URL is not set");
  const url = new URL(raw);
  for (const key of ["pgbouncer", "connection_limit", "pool_timeout", "schema"]) url.searchParams.delete(key);
  const pooler = url.hostname.endsWith(".pooler.supabase.com");
  const hosted = pooler || /^db\.[a-z0-9]+\.supabase\.co$/.test(url.hostname);
  const ssl = hosted ? { ca: [...rootCertificates, supabaseRoot], rejectUnauthorized: true, servername: url.hostname } : undefined;
  if (hosted) url.searchParams.delete("sslmode");
  if (!pooler) return { url: url.toString(), prepare: url.port !== "6543", ssl };
  const transaction = process.env.DB_POOL_MODE === "transaction";
  url.port = transaction ? "6543" : "5432";
  return { url: url.toString(), prepare: !transaction, ssl };
}

// Seconds an unused connection stays open. Short on Vercel so instances release session slots quickly.
const IDLE_S = serverless ? 2 : 20;

function create() {
  const { url, prepare, ssl } = resolveUrl();
  return postgres(url, {
    prepare,
    ...(ssl && { ssl }),
    // All instances (and a local dev server) share 15 session slots: keep each small.
    max: Number(process.env.DB_POOL_MAX) || (serverless ? 2 : 3),
    idle_timeout: IDLE_S,
    connect_timeout: 10,
    connection: { search_path: "dragon_up,public" },
    onnotice: () => {},
    transform: { undefined: null },
  });
}

export type Sql = ReturnType<typeof postgres>;

/**
 * Vercel freezes an instance once a request (and its waitUntil work) is done, and timers don't run
 * while frozen. Two consequences, two guards:
 * 1. Drain before freeze: after each use, keep the request alive until idle_timeout has closed the
 *    pool's connections (what @vercel/functions' attachDatabasePool does for `pg`). Otherwise a
 *    frozen instance keeps its session slots and the pool runs out (EMAXCONNSESSION).
 * 2. Fresh pool after a freeze: if the instance was quiet longer than idle_timeout yet connections
 *    are left, they may be dead (the network drops them silently and a query on one never answers),
 *    so start a new pool and let the old one close in the background.
 */
function vercelPool(): Sql {
  let pool = create();
  let lastUse = Date.now();
  let hold: { timer: ReturnType<typeof setTimeout>; done: () => void } | null = null;

  const keepAwake = () => {
    if (hold) {
      clearTimeout(hold.timer);
      hold.done();
    }
    let done!: () => void;
    const p = new Promise<void>((r) => (done = r));
    // idle_timeout counts from when a query finishes, so leave room for the query itself.
    const timer = setTimeout(() => {
      hold = null;
      done();
    }, IDLE_S * 1000 + 1500);
    hold = { timer, done };
    try {
      waitUntil(p);
    } catch {
      /* outside a request (build, scripts): nothing to keep alive */
    }
  };

  const current = () => {
    const now = Date.now();
    if (now - lastUse > IDLE_S * 1000 + 1500) {
      const old = pool;
      pool = create();
      void old.end({ timeout: 5 }).catch(() => {});
    }
    lastUse = now;
    keepAwake();
    return pool;
  };

  return new Proxy(pool, {
    apply: (_target, _this, args) => (current() as unknown as (...a: unknown[]) => unknown)(...args),
    get: (_target, prop) => {
      const p = current();
      const v = Reflect.get(p, prop);
      return typeof v === "function" ? v.bind(p) : v;
    },
  });
}

export const sql: Sql = (globalThis.__dragonUpSql ??= serverless ? vercelPool() : create());
