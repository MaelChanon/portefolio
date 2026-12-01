import { defineConfig } from "drizzle-kit"

export default defineConfig({
  dialect: "postgresql",
  schema: "./src/db/schema.ts",
  out: "./drizzle",
  dbCredentials: { url: process.env.DATABASE_URL ?? "" },
  // Only manage the portfolio tables (leaves e.g. `_prisma_migrations` alone).
  tablesFilter: ["Owner", "Project", "Logo", "ProjectLogo", "Experience"]
})
