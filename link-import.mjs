function validateImportedAddress(value, allowedHosts) {
  if (typeof value !== "string" || !value.trim()) return "";
  const text = value.trim();
  try {
    const url = new URL(/^[a-z][a-z\d+.-]*:/i.test(text) ? text : `https://${text}`);
    if (url.protocol !== "https:" || !allowedHosts.has(url.hostname) ||
        url.username || url.password || url.port) return "";
    return url.href;
  } catch {
    return "";
  }
}

export function parseImportedLinks(hash, ownerHost, gatewayHost = "") {
  const match = /^#links=([A-Za-z0-9_-]+={0,2})$/.exec(hash);
  if (!match) return { ok: false };

  try {
    const encoded = match[1].replace(/-/g, "+").replace(/_/g, "/");
    const padded = encoded + "=".repeat((4 - encoded.length % 4) % 4);
    const bytes = Uint8Array.from(atob(padded), (character) => character.charCodeAt(0));
    const data = JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(bytes));
    if (!data || typeof data !== "object" || Array.isArray(data)) return { ok: false };

    const allowedHosts = new Set([ownerHost, gatewayHost].filter(Boolean).map((host) => host.toLowerCase()));
    const links = {};
    for (const app of ["money", "life"]) {
      if (!Object.hasOwn(data, app) || !data[app]) continue;
      const url = validateImportedAddress(data[app], allowedHosts);
      if (!url) return { ok: false };
      links[app] = url;
    }
    return Object.keys(links).length ? { ok: true, links } : { ok: false };
  } catch {
    return { ok: false };
  }
}
