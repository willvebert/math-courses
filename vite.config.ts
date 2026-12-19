/**
 * Vite build for the v2 static app (`dist/`), served directly by the Pages bridge.
 *
 * - `app/` is the Preact shell (Phase 2 grows it into Study / Drill / Exam / Mentor).
 * - `sw.ts` builds to an unhashed root `dist/sw.js` with the precache list injected.
 * - The bridge proxy (`pages-bridge/_worker.js`), its `/api/*`-only `_routes.json`, `_headers`, and the
 *   vendored KaTeX 0.16.27 bundle are copied into `dist/`. Nothing else from the repo enters `dist/`
 *   (enforced by `tests/dist.test.ts`).
 */
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { defineConfig, type Plugin } from "vite";
import preact from "@preact/preset-vite";

const ROOT = fileURLToPath(new URL(".", import.meta.url));
export const KATEX_VERSION = "0.16.27";
export const KATEX_PUBLIC_DIR = `vendor/katex-${KATEX_VERSION}`;
export const SW_PLACEHOLDER = "__VDM_PRECACHE_MANIFEST__";

/** Files that ship in dist/ but must never be precached by the Service Worker. */
const NEVER_PRECACHE = new Set(["sw.js", "_worker.js", "_routes.json", "_headers"]);

function walk(dir: string): string[] {
  const out: string[] = [];
  for (const name of readdirSync(dir)) {
    const full = join(dir, name);
    if (statSync(full).isDirectory()) out.push(...walk(full));
    else out.push(full);
  }
  return out;
}

function toPosix(p: string): string {
  return p.split(sep).join("/");
}

/** Copies bridge files, `_headers` and KaTeX, then injects the precache list into `sw.js`. */
function vdmStaticPlugin(): Plugin {
  return {
    name: "vdm-static-copy-and-precache",
    apply: "build",
    enforce: "post",
    generateBundle(_options, bundle) {
      const copies: Array<[string, string]> = [
        ["pages-bridge/_worker.js", "_worker.js"],
        ["pages-bridge/_routes.json", "_routes.json"],
        ["_headers", "_headers"]
      ];
      const katexDir = resolve(ROOT, "core/assets/katex");
      for (const file of walk(katexDir)) {
        copies.push([toPosix(relative(ROOT, file)), `${KATEX_PUBLIC_DIR}/${toPosix(relative(katexDir, file))}`]);
      }
      for (const [from, to] of copies) {
        this.emitFile({ type: "asset", fileName: to, source: readFileSync(resolve(ROOT, from)) });
      }

      const names = new Set([...Object.keys(bundle), ...copies.map(([, to]) => to), "index.html"]);
      const precache = [...names]
        .filter((name) => !NEVER_PRECACHE.has(name))
        .filter((name) => !name.endsWith(".map"))
        .map((name) => (name === "index.html" ? "/" : `/${name}`))
        .sort();

      const sw = bundle["sw.js"];
      if (!sw || sw.type !== "chunk") {
        this.error("sw.js chunk missing from bundle");
        return;
      }
      const literal = new RegExp(`["'\`]${SW_PLACEHOLDER}["'\`]`, "g");
      if (!literal.test(sw.code)) {
        this.error(`sw.js does not contain the ${SW_PLACEHOLDER} string literal`);
        return;
      }
      sw.code = sw.code.replace(literal, JSON.stringify(precache));
    }
  };
}

export default defineConfig({
  root: resolve(ROOT, "app"),
  publicDir: false,
  plugins: [preact(), vdmStaticPlugin()],
  resolve: {
    alias: {
      "@vdm/contracts": resolve(ROOT, "packages/contracts/src/index.ts"),
      "@vdm/math-kernel": resolve(ROOT, "packages/math-kernel/src/index.ts")
    }
  },
  server: {
    proxy: {
      "/api": { target: "http://localhost:8787", changeOrigin: false }
    }
  },
  build: {
    outDir: resolve(ROOT, "dist"),
    emptyOutDir: true,
    sourcemap: false,
    rolldownOptions: {
      input: {
        main: resolve(ROOT, "app/index.html"),
        sw: resolve(ROOT, "sw.ts")
      },
      output: {
        entryFileNames: (chunk) => (chunk.name === "sw" ? "sw.js" : "assets/[name]-[hash].js"),
        chunkFileNames: "assets/[name]-[hash].js",
        assetFileNames: "assets/[name]-[hash][extname]"
      }
    }
  }
});
