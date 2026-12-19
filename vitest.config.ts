/**
 * Two Vitest projects:
 * - `node`: contracts, math kernel, service-worker policy, dist checks and golden-seed parity.
 * - `workers`: Worker + D1 integration tests inside workerd (`@cloudflare/vitest-plugin`). D1 is a fresh local
 *   Miniflare database built from the test-only Practice auth schema + `0019` + `0020`; nothing remote is touched.
 */
import { fileURLToPath } from "node:url";
import { cloudflareTest, readD1Migrations } from "@cloudflare/vitest-plugin";
import { defineConfig } from "vitest/config";

const r = (p: string) => fileURLToPath(new URL(p, import.meta.url));
const alias = {
  "@vdm/contracts": r("./packages/contracts/src/index.ts"),
  "@vdm/math-kernel": r("./packages/math-kernel/src/index.ts")
};

export default defineConfig(async () => {
  const authSchema = await readD1Migrations(r("./tests/fixtures/practice-auth-migrations"));
  const learning = (await readD1Migrations(r("./migrations"))).filter((m) => /^00(19|20)_/.test(m.name));
  const migrations = [...authSchema, ...learning];

  return {
    resolve: { alias },
    test: {
      projects: [
        {
          resolve: { alias },
          test: {
            name: "node",
            environment: "node",
            include: ["tests/**/*.test.ts"],
            exclude: ["tests/worker/**", "node_modules/**"]
          }
        },
        {
          resolve: { alias },
          plugins: [
            cloudflareTest({
              miniflare: {
                compatibilityDate: "2026-12-13",
                d1Databases: ["DB"],
                bindings: {
                  SESSION_SIGNING_KEY: "test-only-signing-key-not-a-secret",
                  TEST_MIGRATIONS: migrations
                }
              }
            })
          ],
          test: {
            name: "workers",
            include: ["tests/worker/**/*.test.ts"],
            setupFiles: ["tests/worker/apply-migrations.ts"]
          }
        }
      ]
    }
  };
});
