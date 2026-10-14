import { createFileRoute } from "@tanstack/react-router";

/**
 * Non-sensitive liveness and release fingerprint. This is NOT a database,
 * payment, or fulfillment readiness guarantee.
 */
export const Route = createFileRoute("/api/public/health")({
  server: {
    handlers: {
      GET: async () =>
        new Response(
          JSON.stringify({
            service: "inntime",
            status: "ok",
            check: "liveness",
            version: import.meta.env.VITE_APP_COMMIT_SHA || process.env.INNTIME_COMMIT_SHA || "unknown",
          }),
          {
            status: 200,
            headers: {
              "content-type": "application/json; charset=utf-8",
              "cache-control": "no-store",
              "x-content-type-options": "nosniff",
            },
          },
        ),
    },
  },
});
