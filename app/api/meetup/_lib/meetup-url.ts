const BARTJS_HOSTS = new Set(["meetup.com", "www.meetup.com"]);

export function getBartJsMeetupUrl(value: unknown): string | null {
  if (typeof value !== "string") return null;

  const url = /^https?:\/\//i.test(value) ? value : `https://${value}`;
  try {
    const parsedUrl = new URL(url);
    const isHttp = ["http:", "https:"].includes(parsedUrl.protocol);
    const isBartJsHost = BARTJS_HOSTS.has(parsedUrl.hostname.toLowerCase());
    const isBartJsPath = /^\/bartjs(?:\/|$)/i.test(parsedUrl.pathname);
    return isHttp && isBartJsHost && isBartJsPath ? parsedUrl.href : null;
  } catch {
    return null;
  }
}
