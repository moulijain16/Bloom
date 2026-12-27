export function getSafeReturnPath() {
  const next = new URLSearchParams(window.location.search).get("next");
  return sanitizeInternalPath(next);
}

export function sanitizeInternalPath(next: string | null | undefined) {
  if (!next) return "/";

  const base = "https://bloom.invalid";
  const target = new URL(next, base);
  if (target.origin !== base) return "/";

  return `${target.pathname}${target.search}${target.hash}`;
}
