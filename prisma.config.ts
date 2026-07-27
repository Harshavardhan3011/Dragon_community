import "dotenv/config";
import { defineConfig, env } from "prisma/config";

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
    seed: "cross-env NODE_TLS_REJECT_UNAUTHORIZED=0 npx ts-node --project tsconfig.seed.json prisma/seed.ts",
  },
  datasource: {
    // CLI uses DIRECT_URL: migrations need a direct/session connection
    // (pgbouncer transaction mode blocks DDL and advisory locks)
    url: env("DIRECT_URL"),
  },
});

