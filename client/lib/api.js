const baseUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api";

export async function api(path, options = {}) {
  const token = typeof window === "undefined" ? null : window.localStorage.getItem("doctor-tracker-token");
  const response = await fetch(`${baseUrl}${path}`, {
    ...options,
    headers: { "Content-Type": "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}), ...options.headers },
  });
  const body = response.status === 204 ? null : await response.json();
  if (!response.ok) throw new Error(body?.message || "Something went wrong");
  return body;
}
