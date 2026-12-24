export function iste(yol, govde) {
  const headers = { "X-Kontrol": new URLSearchParams(location.search).get("k") || "" };
  return fetch(yol, govde ? { method: "POST", headers: { ...headers, "Content-Type": "application/json" }, body: JSON.stringify(govde) } : { headers }).catch(() => null);
}
