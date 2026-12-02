import { createFileRoute } from "@tanstack/react-router";
import { db } from "@/server/db";

export const Route = createFileRoute("/health")({
  server: {
    handlers: {
      GET: async () => {
        try {
          await db.prepare("SELECT 1 healthy").get();
          return Response.json(
            { status: "ok", database: "reachable" },
            {
              status: 200,
              headers: {
                "cache-control": "no-store",
                "x-robots-tag": "noindex, nofollow",
              },
            },
          );
        } catch {
          return Response.json(
            { status: "degraded", database: "unreachable" },
            {
              status: 503,
              headers: {
                "cache-control": "no-store",
                "x-robots-tag": "noindex, nofollow",
              },
            },
          );
        }
      },
    },
  },
});
