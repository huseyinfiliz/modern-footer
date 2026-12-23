export function normalizeHostname(hostname: string): string {
  return hostname.replace(/^www\./, '');
}

export function isExternalLink(link: string): boolean {
  try {
    const url = new URL(link, window.location.origin);
    return normalizeHostname(window.location.hostname) !== normalizeHostname(url.hostname);
  } catch {
    return false;
  }
}
