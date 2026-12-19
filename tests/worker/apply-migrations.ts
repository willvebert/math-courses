import { applyD1Migrations, env } from "cloudflare:test";

// Runs before every test file; applyD1Migrations is idempotent (tracks applied names in d1_migrations).
await applyD1Migrations(env.DB, env.TEST_MIGRATIONS);
