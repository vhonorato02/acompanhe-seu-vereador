import { COLLECTOR_USER_AGENT } from "../site";

export const API_URL = "https://www.pindamonhangaba.sp.leg.br/jsonweb/web-aplicativo.php";
export const USER_AGENT = COLLECTOR_USER_AGENT;

export class CollectionError extends Error {
  constructor(
    message: string,
    readonly kind: "vazio" | "bloqueio" | "http" | "formato" | "rede" | "plausibilidade",
  ) {
    super(message);
    this.name = "CollectionError";
  }
}

type FetchLike = (url: string, init: { headers: Record<string, string>; signal: AbortSignal; redirect: "error" }) => Promise<{
  status: number;
  text(): Promise<string>;
  headers?: { get(name: string): string | null };
}>;

const MAX_RETRY_AFTER_MS = 60_000;

function retryAfterWait(value: string | null | undefined, now = Date.now()): number | null {
  if (!value) return null;
  const s = Number(value);
  const ms = Number.isFinite(s) ? s * 1000 : Date.parse(value) - now;
  if (!Number.isFinite(ms) || ms < 0) return null;
  return Math.min(ms, MAX_RETRY_AFTER_MS);
}

export interface ClientOptions {
  token: string;

  intervalMs?: number;
  fetchImpl?: FetchLike;
  sleep?: (ms: number) => Promise<void>;
  timeoutMs?: number;
}

export class CouncilClient {
  private last = 0;
  requests = 0;
  private readonly intervalMs: number;
  private readonly fetchImpl: FetchLike;
  private readonly sleep: (ms: number) => Promise<void>;
  private readonly timeoutMs: number;

  constructor(private readonly opts: ClientOptions) {
    this.intervalMs = Math.max(1000, opts.intervalMs ?? 1100);
    this.fetchImpl = opts.fetchImpl ?? ((url, init) => fetch(url, init));
    this.sleep = opts.sleep ?? ((ms) => new Promise((r) => setTimeout(r, ms)));
    this.timeoutMs = opts.timeoutMs ?? 40_000;
  }

  async get(call: string, params: Record<string, string | number> = {}): Promise<unknown> {
    const wait = this.last + this.intervalMs - Date.now();
    if (wait > 0) await this.sleep(wait);
    const qs = new URLSearchParams({ keysoft: this.opts.token, call });
    for (const [k, v] of Object.entries(params)) qs.set(k, String(v));
    const description = `${call}${Object.entries(params).map(([k, v]) => ` ${k}=${v}`).join("")}`;

    let lastError: unknown;
    let requestedWait: number | null = null;
    for (let attempt = 1; attempt <= 3; attempt++) {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), this.timeoutMs);
      try {
        this.requests++;
        const res = await this.fetchImpl(`${API_URL}?${qs.toString()}`, {
          headers: { "User-Agent": USER_AGENT, Accept: "application/json" },
          signal: controller.signal,
          redirect: "error",
        });
        this.last = Date.now();
        const body = await res.text();
        if (/Bot Verification|lsrecap/i.test(body)) {
          throw new CollectionError(`Desafio anti-robô em ${description}; coleta interrompida.`, "bloqueio");
        }
        if (res.status === 429) {

          requestedWait = retryAfterWait(res.headers?.get("retry-after")) ?? 30_000;
          throw new CollectionError(`HTTP 429 em ${description}`, "http");
        }
        if (res.status >= 500) throw new CollectionError(`HTTP ${res.status} em ${description}`, "http");
        if (res.status !== 200) {
          throw new CollectionError(`HTTP ${res.status} em ${description}`, "http");
        }

        if (body.trim() === "") throw new CollectionError(`Resposta vazia em ${description} (token inválido?)`, "vazio");
        try {
          return JSON.parse(body) as unknown;
        } catch {
          throw new CollectionError(`Resposta não é JSON em ${description}`, "formato");
        }
      } catch (e) {
        this.last = Date.now();
        lastError = e;
        const retryable =
          !(e instanceof CollectionError) || (e.kind === "http" && /HTTP (5\d\d|429)/.test(e.message));
        if (!retryable || attempt === 3) break;
        const backoff = 2000 * 2 ** (attempt - 1) + Math.floor(Math.random() * 500);
        await this.sleep(requestedWait ?? backoff);
        requestedWait = null;
      } finally {
        clearTimeout(timer);
      }
    }
    if (lastError instanceof CollectionError) throw lastError;

    const reason = lastError instanceof Error ? lastError.name : "erro desconhecido";
    throw new CollectionError(`Falha de rede em ${description} (${reason})`, "rede");
  }
}
