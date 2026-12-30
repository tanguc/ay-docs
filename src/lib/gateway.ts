export const home = 'http://localhost:8317';

/** The start of a gateway's address from what a reader typed, or null. Only http and https */
export function read(text: string): string | null {
  const typed = text.trim();
  if (!typed) return null;
  const local = /^(localhost|127\.|\[?::1|[\w-]+(\.local)?(:\d+)?(\/|$))/i.test(typed);
  try {
    const url = new URL(/^[a-z][a-z\d+.-]*:\/\//i.test(typed) ? typed : `${local ? 'http' : 'https'}://${typed}`);
    if (!/^https?:$/.test(url.protocol) || !url.hostname || url.username) return null;
    return url.origin + url.pathname.replace(/\/admin(\/.*)?$/, '').replace(/\/+$/, '');
  } catch {
    return null;
  }
}
