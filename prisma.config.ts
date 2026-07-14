import "dotenv/config";

import { defineConfig } from "prisma/config";

const buildOnlyUrl = "postgresql://build:build@127.0.0.1:5432/geramedic_build";

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
  },
  datasource: {
    url: process.env.DIRECT_URL ?? process.env.DATABASE_URL ?? buildOnlyUrl,
  },
});
