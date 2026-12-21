/**
 * Vite build for the v2 static app (`dist/`), served directly by the Pages bridge.
 *
 * - `app/` is the Preact shell (Phase 2 grows it into Study / Drill / Exam / Mentor).
 * - `sw.ts` builds to an unhashed root `dist/sw.js` with the precache list injected.
 * - The bridge proxy (`pages-bridge/_worker.js`), its `/api/*`-only `_routes.json`, `_headers`, and the
 *   vendored KaTeX 0.16.27 bundle (woff2 only) and MathLive's fonts are copied into `dist/vendor/` (and served
 *   from the same paths by the dev server). Nothing else from the repo enters `dist/`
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
export const MATHLIVE_FONTS_PUBLIC_DIR = "vendor/mathlive/fonts";
export const SW_PLACEHOLDER = "__VDM_PRECACHE_MANIFEST__";

/** Public vendor directories → source directories (shared by the dev middleware and the build copy). */
const VENDOR_DIRS: Array<[string, string]> = [
  [KATEX_PUBLIC_DIR, "core/assets/katex"],
  [MATHLIVE_FONTS_PUBLIC_DIR, "node_modules/mathlive/fonts"]
];

const MIME: Record<string, string> = { ".css": "text/css", ".js": "text/javascript", ".woff2": "font/woff2", ".woff": "font/woff", ".ttf": "font/ttf" };

/** Files that ship in dist/ but must never be precached by the Service Worker. */
const LEGACY_SW_PATHS = ["prealgebra", "act-math", "sat-math"].map((slug) => `courses/${slug}/service-worker.js`);
const NEVER_PRECACHE = new Set(["sw.js", "_worker.js", "_routes.json", "_headers", "_redirects", ...LEGACY_SW_PATHS]);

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
        ["_headers", "_headers"],
        ["pages-bridge/_redirects", "_redirects"],
        // v1 per-course Service Workers are retired in place (see the file header); never precached.
        ...LEGACY_SW_PATHS.map((to): [string, string] => ["pages-bridge/legacy-service-worker.js", to])
      ];
      for (const [publicDir, srcDir] of VENDOR_DIRS) {
        const abs = resolve(ROOT, srcDir);
        for (const file of walk(abs)) copies.push([toPosix(relative(ROOT, file)), `${publicDir}/${toPosix(relative(abs, file))}`]);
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

/** Serves `/vendor/*` from the source dirs in dev and links the KaTeX stylesheet into every HTML entry. */
function vdmVendorPlugin(): Plugin {
  return {
    name: "vdm-vendor",
    transformIndexHtml() {
      return [{ tag: "link", attrs: { rel: "stylesheet", href: `/${KATEX_PUBLIC_DIR}/katex.min.css` }, injectTo: "head" }];
    },
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const path = decodeURIComponent((req.url ?? "").split("?")[0] ?? "");
        for (const [publicDir, srcDir] of VENDOR_DIRS) {
          const prefix = `/${publicDir}/`;
          if (!path.startsWith(prefix)) continue;
          const base = resolve(ROOT, srcDir);
          const file = resolve(base, path.slice(prefix.length));
          if (!file.startsWith(base + sep)) break;
          try {
            const body = readFileSync(file);
            const ext = file.slice(file.lastIndexOf("."));
            res.setHeader("Content-Type", MIME[ext] ?? "application/octet-stream");
            res.end(body);
            return;
          } catch {
            break;
          }
        }
        next();
      });
    }
  };
}

export default defineConfig({
  root: resolve(ROOT, "app"),
  publicDir: false,
  plugins: [preact(), vdmVendorPlugin(), vdmStaticPlugin()],
  resolve: {
    alias: {
      "@vdm/contracts": resolve(ROOT, "packages/contracts/src/index.ts"),
      "@vdm/math-kernel": resolve(ROOT, "packages/math-kernel/src/index.ts"),
      "@vdm/core": resolve(ROOT, "packages/core"),
      "@vdm/courses": resolve(ROOT, "courses")
    }
  },
  server: {
    proxy: {
      // Override with VDM_API_ORIGIN when another local Worker already holds :8787.
      "/api": { target: process.env.VDM_API_ORIGIN ?? "http://localhost:8787", changeOrigin: false }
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
