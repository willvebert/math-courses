/**
 * Three Vitest projects:
 * - `node`: contracts, math kernel, sync client, service-worker policy, dist checks and golden-seed parity.
 * - `ui`: Preact components under happy-dom (`tests/ui/`).
 * - `workers`: Worker + D1 integration tests inside workerd (`@cloudflare/vitest-plugin`). D1 is a fresh local
 *   Miniflare database built from the test-only Practice auth schema + `0019` + `0020`; nothing remote is touched.
 */
import { fileURLToPath } from "node:url";
import { cloudflareTest, readD1Migrations } from "@cloudflare/vitest-plugin";
import { defineConfig } from "vitest/config";

const r = (p: string) => fileURLToPath(new URL(p, import.meta.url));
const alias = {
  "@vdm/contracts": r("./packages/contracts/src/index.ts"),
  "@vdm/math-kernel": r("./packages/math-kernel/src/index.ts"),
  "@vdm/core": r("./packages/core"),
  "@vdm/courses": r("./courses")
};

/** The biggest tests take 1 to 2 seconds alone but passed 5 (the default limit) when the computer was busy. */
const SLOW_COMPUTER_MS = 20_000;

export default defineConfig(async () => {
  const authSchema = await readD1Migrations(r("./tests/fixtures/practice-auth-migrations"));
  const learning = (await readD1Migrations(r("./migrations"))).filter((m) => /^00(19|20|21)_/.test(m.name));
  const migrations = [...authSchema, ...learning];

  return {
    resolve: { alias },
    test: {
      projects: [
        {
          resolve: { alias },
          test: {
            name: "node",
            testTimeout: SLOW_COMPUTER_MS,
            environment: "node",
            include: ["tests/**/*.test.ts"],
            exclude: ["tests/worker/**", "tests/ui/**", "node_modules/**"]
          }
        },
        {
          resolve: { alias },
          oxc: { jsx: { runtime: "automatic" as const, importSource: "preact" } },
          test: {
            name: "ui",
            testTimeout: SLOW_COMPUTER_MS,
            environment: "happy-dom",
            setupFiles: [r("./tests/ui/setup.ts")],
            // Never fetch anything from the network in UI tests (Desmos iframe, scripts, styles).
            environmentOptions: {
              happyDOM: {
                settings: {
                  disableIframePageLoading: true,
                  disableJavaScriptFileLoading: true,
                  disableCSSFileLoading: true,
                  navigation: { disableChildFrameNavigation: true, disableChildPageNavigation: true }
                }
              }
            },
            include: ["tests/ui/**/*.test.{ts,tsx}"]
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
