import { COLLECTOR_USER_AGENT } from "../site";

export const API_URL = "https://www.pindamonhangaba.sp.leg.br/jsonweb/web-aplicativo.php";
export const USER_AGENT = COLLECTOR_USER_AGENT;

export type CollectionErrorKind = "empty" | "blocked" | "http" | "format" | "network" | "plausibility";

export class CollectionError extends Error {
  constructor(
    message: string,
    readonly kind: CollectionErrorKind,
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

const ATTEMPTS = 3;
const MIN_INTERVAL_MS = 1000;
const DEFAULT_INTERVAL_MS = 1100;
const DEFAULT_TIMEOUT_MS = 40_000;
const DEFAULT_RETRY_AFTER_MS = 30_000;
const MAX_RETRY_AFTER_MS = 60_000;
const BACKOFF_BASE_MS = 2000;
const BACKOFF_JITTER_MS = 500;
export const CHALLENGE_COOLDOWN_MS = [90_000, 240_000] as const;
const CHALLENGE_MARKERS = /Bot Verification|lsrecap/i;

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
  log?: (line: string) => void;
}

export class CouncilClient {
  private last = 0;
  private pace: number;
  requests = 0;
  challenges = 0;
  private readonly fetchImpl: FetchLike;
  private readonly sleep: (ms: number) => Promise<void>;
  private readonly timeoutMs: number;
  private readonly log: (line: string) => void;

  constructor(private readonly opts: ClientOptions) {
    this.pace = Math.max(MIN_INTERVAL_MS, opts.intervalMs ?? DEFAULT_INTERVAL_MS);
    this.fetchImpl = opts.fetchImpl ?? ((url, init) => fetch(url, init));
    this.sleep = opts.sleep ?? ((ms) => new Promise((r) => setTimeout(r, ms)));
    this.timeoutMs = opts.timeoutMs ?? DEFAULT_TIMEOUT_MS;
    this.log = opts.log ?? (() => undefined);
  }

  get intervalMs(): number {
    return this.pace;
  }

  async get(call: string, params: Record<string, string | number> = {}): Promise<unknown> {
    const qs = new URLSearchParams({ keysoft: this.opts.token, call });
    for (const [k, v] of Object.entries(params)) qs.set(k, String(v));
    const description = `${call}${Object.entries(params).map(([k, v]) => ` ${k}=${v}`).join("")}`;

    let lastError: unknown;
    for (let attempt = 1; attempt <= ATTEMPTS; attempt++) {
      const wait = this.last + this.pace - Date.now();
      if (wait > 0) await this.sleep(wait);
      let pause: number | null = null;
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
        if (CHALLENGE_MARKERS.test(body)) {
          throw new CollectionError(`Anti-bot challenge at ${description}`, "blocked");
        }
        if (res.status === 429) {
          pause = retryAfterWait(res.headers?.get("retry-after")) ?? DEFAULT_RETRY_AFTER_MS;
          throw new CollectionError(`HTTP 429 at ${description}`, "http");
        }
        if (res.status !== 200) throw new CollectionError(`HTTP ${res.status} at ${description}`, "http");
        if (body.trim() === "") throw new CollectionError(`Empty response at ${description} (invalid token?)`, "empty");
        try {
          return JSON.parse(body) as unknown;
        } catch {
          throw new CollectionError(`Response at ${description} is not JSON`, "format");
        }
      } catch (e) {
        this.last = Date.now();
        lastError = e;
        const delay = this.retryDelay(e, attempt, pause);
        if (delay === null || attempt === ATTEMPTS) break;
        this.log(`${e instanceof Error ? e.message : String(e)}; retrying in ${Math.round(delay / 1000)} s`);
        await this.sleep(delay);
      } finally {
        clearTimeout(timer);
      }
    }
    if (lastError instanceof CollectionError) throw lastError;

    const reason = lastError instanceof Error ? lastError.name : "unknown error";
    throw new CollectionError(`Network failure at ${description} (${reason})`, "network");
  }

  private retryDelay(e: unknown, attempt: number, pause: number | null): number | null {
    if (!(e instanceof CollectionError)) return this.backoff(attempt);
    if (e.kind === "blocked") {
      this.challenges++;
      this.pace = Math.min(this.pace * 2, 8 * DEFAULT_INTERVAL_MS);
      return CHALLENGE_COOLDOWN_MS[attempt - 1] ?? null;
    }
    if (e.kind !== "http") return null;
    if (pause !== null) return pause;
    return /^HTTP 5\d\d /.test(e.message) ? this.backoff(attempt) : null;
  }

  private backoff(attempt: number): number {
    return BACKOFF_BASE_MS * 2 ** (attempt - 1) + Math.floor(Math.random() * BACKOFF_JITTER_MS);
  }
}
