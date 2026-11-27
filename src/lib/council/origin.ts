const OFFICIAL_HOSTS = new Set(["www.pindamonhangaba.sp.leg.br", "pindamonhangaba.sp.leg.br"]);

export function councilOrigin(raw: string): URL | null {
  try {
    const u = new URL(raw);
    if (
      u.protocol !== "https:" ||
      !OFFICIAL_HOSTS.has(u.hostname) ||
      u.port !== "" ||
      u.username !== "" ||
      u.password !== ""
    ) return null;
    return u;
  } catch {
    return null;
  }
}
