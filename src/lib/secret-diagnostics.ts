import "server-only";

/** Redact known credentials and common credential formats before retaining diagnostic text. */
export function secretSafeDiagnostic(value: unknown, limit = 300): string {
  let text = value instanceof Error ? value.message : String(value ?? "");
  for (const [name, secret] of Object.entries(process.env).sort((a, b) => (b[1]?.length ?? 0) - (a[1]?.length ?? 0))) {
    if (!secret || secret.length < 6 || name.startsWith("NEXT_PUBLIC_")) continue;
    if (!/(?:SECRET|TOKEN|PASSWORD|PRIVATE_KEY|API_KEY|SERVICE_ROLE_KEY|DATABASE_URL|POSTGRES_URL|DIRECT_URL)/i.test(name)) continue;
    text = text.replaceAll(secret, "[redacted]");
    text = text.replaceAll(encodeURIComponent(secret), "[redacted]");
  }
  return text
    .replace(/postgres(?:ql)?:\/\/[^\s"'<>]+/gi, "[database-url]")
    .replace(/(https?:\/\/)[^\s/@]+:[^\s/@]+@/gi, "$1[redacted]@")
    .replace(/\bAIza[0-9A-Za-z_-]{30,}/g, "[redacted]")
    .replace(/\b(?:sk-[A-Za-z0-9_-]{20,}|re_[A-Za-z0-9_]{20,}|gh[pousr]_[A-Za-z0-9_]{20,}|github_pat_[A-Za-z0-9_]{20,}|ya29\.[A-Za-z0-9._-]+|GOCSPX-[A-Za-z0-9_-]+|1\/\/[A-Za-z0-9_-]+)\b/g, "[redacted]")
    .replace(/\beyJ[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\b/g, "[redacted]")
    .replace(/(\b(?:authorization|bearer)\s*[:=]?\s+)(?:bearer\s+)?[^\s"',;]+/gi, "$1[redacted]")
    .replace(/((?:[?&]|\b)(?:api[_-]?key|key|access[_-]?token|refresh[_-]?token|client[_-]?secret|password|secret|token)\s*[=:]\s*)[^\s&"'<>;,]+/gi, "$1[redacted]")
    .replace(/("(?:api[_-]?key|key|access[_-]?token|refresh[_-]?token|client[_-]?secret|password|secret|token)"\s*:\s*")[^"]+/gi, "$1[redacted]")
    .slice(0, limit);
}
