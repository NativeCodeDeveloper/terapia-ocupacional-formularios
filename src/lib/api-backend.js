const baseUrl = () =>
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") || "http://localhost:8080";

/**
 * @param {string} path - Ruta del API Spring (ej. /api/me)
 * @param {{ getToken?: () => Promise<string | null>, init?: RequestInit }} options
 */
export async function fetchBackend(path, { getToken, init = {} } = {}) {
  const headers = new Headers(init.headers);

  if (getToken) {
    const token = await getToken();
    if (token) {
      headers.set("Authorization", `Bearer ${token}`);
    }
  }

  if (!headers.has("Content-Type") && init.body) {
    headers.set("Content-Type", "application/json");
  }

  return fetch(`${baseUrl()}${path}`, {
    ...init,
    headers,
  });
}