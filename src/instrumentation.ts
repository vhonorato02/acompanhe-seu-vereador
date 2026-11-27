import type { Instrumentation } from "next";
import { logEvent } from "@/lib/log";

const MESSAGE_LIMIT = 500;

export const onRequestError: Instrumentation.onRequestError = (error, request, context) => {
  const failure = error instanceof Error ? error : new Error(String(error));
  logEvent("error", "request_failed", {
    method: request.method,
    path: request.path.split("?")[0],
    route: context.routePath,
    routeType: context.routeType,
    requestId: (Array.isArray(request.headers["x-vercel-id"]) ? request.headers["x-vercel-id"][0] : request.headers["x-vercel-id"]) ?? undefined,
    digest: "digest" in failure && typeof failure.digest === "string" ? failure.digest : undefined,
    name: failure.name,
    message: failure.message.slice(0, MESSAGE_LIMIT),
  });
};
