const baseUrl = (import.meta.env.VITE_API_URL || "https://portfolio-backend-dfei.onrender.com/api").replace(/\/$/, "");
const sessionKey = "portfolio-session";

export function readSession() {
  try {
    const session = JSON.parse(sessionStorage.getItem(sessionKey));
    if (session?.token && session?.userId && session.expiresAt > Date.now()) return session;
  } catch {
    // A malformed session starts signed out.
  }
  sessionStorage.removeItem(sessionKey);
  return null;
}

export function saveSession(session) {
  if (session) sessionStorage.setItem(sessionKey, JSON.stringify(session));
  else sessionStorage.removeItem(sessionKey);
}

export function apiUrl(path) {
  return `${baseUrl}/${path}`;
}

export async function authorizedFetch(url, options = {}) {
  const headers = new Headers(options.headers);
  const token = readSession()?.token;
  if (token) headers.set("Authorization", `Bearer ${token}`);

  const response = await fetch(url, { ...options, headers });
  if (response.status === 401) window.dispatchEvent(new Event("portfolio:session-expired"));
  return response;
}
