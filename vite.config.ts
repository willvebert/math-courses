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
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { defineConfig, type Plugin } from "vite";
import preact from "@preact/preset-vite";
import { precacheVersion } from "./packages/core/sw/policy.ts";

const ROOT = fileURLToPath(new URL(".", import.meta.url));
export const KATEX_VERSION = "0.16.27";
export const KATEX_PUBLIC_DIR = `vendor/katex-${KATEX_VERSION}`;
export const MATHLIVE_FONTS_PUBLIC_DIR = "vendor/mathlive/fonts";
export const SW_PLACEHOLDER = "__VDM_PRECACHE_MANIFEST__";
export const COURSE_MANIFEST_FILE = "precache-manifest.json";

/** Public vendor directories → source directories (shared by the dev middleware and the build copy). */
const VENDOR_DIRS: Array<[string, string]> = [
  [KATEX_PUBLIC_DIR, "vendor/katex"],
  [MATHLIVE_FONTS_PUBLIC_DIR, "node_modules/mathlive/fonts"]
];

/** Courses in the production build. Keep in step with `courses/registry.ts` (enforced by `tests/build/course-images.test.ts`). */
export const PRODUCTION_COURSES = ["prealgebra", "algebra1", "sat-math", "act-math"];

/** Each production course's `images/` folder is served at `/courses/<id>/images/` (cartridges write `./images/x.webp`). */
for (const id of PRODUCTION_COURSES) {
  if (existsSync(resolve(ROOT, `courses/${id}/images`))) VENDOR_DIRS.push([`courses/${id}/images`, `courses/${id}/images`]);
}

const MIME: Record<string, string> = { ".webp": "image/webp", ".svg": "image/svg+xml", ".png": "image/png", ".css": "text/css", ".js": "text/javascript", ".woff2": "font/woff2", ".woff": "font/woff", ".ttf": "font/ttf" };

/** Files that ship in dist/ but must never be precached by the Service Worker. */
const LEGACY_SW_PATHS = ["prealgebra", "act-math", "sat-math"].map((slug) => `courses/${slug}/service-worker.js`);
const NEVER_PRECACHE = new Set(["sw.js", "_worker.js", "_routes.json", ".assetsignore", "_headers", "_redirects", ...LEGACY_SW_PATHS]);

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

type BundleChunk = { type: string; fileName: string; imports?: string[]; dynamicImports?: string[]; facadeModuleId?: string | null; isEntry?: boolean; viteMetadata?: { importedCss?: Set<string> } };

/**
 * Splits shipped files into three cache groups (spec: core up front, each course on first open):
 * - `core`: app shell, entry + CourseShell chunks (static closure), their CSS, KaTeX. Precached on install.
 * - `shared`: lazy chunks the course shell loads on demand (print, MathLive + fonts, Micro-Labs). Cached on first course open.
 * - `courses[id]`: that cartridge's chunk and everything it loads. Cached on first open of that course.
 * Anything else (StaffShell, dev tools) is cached by the runtime cache-first rule when actually used.
 */
export function planCaches(bundle: Record<string, unknown>, vendorFiles: string[]): { core: string[]; shared: string[]; courses: Record<string, string[]> } {
  const chunks = new Map<string, BundleChunk>();
  for (const [name, item] of Object.entries(bundle)) if ((item as BundleChunk).type === "chunk") chunks.set(name, item as BundleChunk);
  const closure = (roots: string[], dynamic: boolean, seen = new Set<string>()): Set<string> => {
    const stack = [...roots];
    while (stack.length) {
      const name = stack.pop()!;
      if (seen.has(name) || !chunks.has(name)) continue;
      seen.add(name);
      const c = chunks.get(name)!;
      stack.push(...(c.imports ?? []), ...(dynamic ? (c.dynamicImports ?? []) : []));
    }
    return seen;
  };
  const cssOf = (names: Iterable<string>) => [...names].flatMap((n) => [...(chunks.get(n)?.viteMetadata?.importedCss ?? [])]);
  const htmlSource = (bundle["index.html"] as { source?: string | Uint8Array } | undefined)?.source;
  const htmlRefs = [...String(htmlSource ?? "").matchAll(/(?:src|href)="\/(assets\/[^"]+\.js)"/g)].map((m) => m[1]!);
  const entry = [...new Set([...[...chunks.values()].filter((c) => c.isEntry && c.fileName !== "sw.js").map((c) => c.fileName), ...htmlRefs])];
  const shell = [...chunks.values()].filter((c) => /\/CourseShell\.tsx$/.test(c.facadeModuleId ?? "")).map((c) => c.fileName);
  const coreChunks = closure([...entry, ...shell], false);
  const katex = vendorFiles.filter((f) => f.startsWith(KATEX_PUBLIC_DIR + "/"));
  const core = new Set<string>(["/", ...[...coreChunks, ...cssOf(coreChunks), ...katex].map((n) => `/${n}`)]);

  const courseRoots = new Map<string, string>();
  for (const c of chunks.values()) {
    const m = /\/courses\/([^/]+)\/index\.ts$/.exec(c.facadeModuleId ?? "");
    if (m) courseRoots.set(m[1]!, c.fileName);
  }
  const courseChunks = new Set([...courseRoots.values()]);
  const sharedChunks = new Set<string>();
  const courseClosure = closure([...courseChunks], true, new Set(coreChunks));
  const shellClosure = closure(shell, false);
  for (const root of shellClosure) for (const d of chunks.get(root)?.dynamicImports ?? []) {
    if (coreChunks.has(d) || courseClosure.has(d) || /\/StaffShell\.tsx$/.test(chunks.get(d)?.facadeModuleId ?? "") || /\/CourseShell\.tsx$/.test(chunks.get(d)?.facadeModuleId ?? "")) continue;
    for (const n of closure([d], true, new Set(coreChunks))) if (!courseClosure.has(n) && !coreChunks.has(n)) sharedChunks.add(n);
  }
  const shared = [...sharedChunks, ...cssOf(sharedChunks), ...vendorFiles.filter((f) => f.startsWith(MATHLIVE_FONTS_PUBLIC_DIR + "/"))].map((n) => `/${n}`);
  const courses: Record<string, string[]> = {};
  for (const [id, root] of courseRoots) {
    const names = [...closure([root], true, new Set(coreChunks))].filter((n) => !sharedChunks.has(n) && !coreChunks.has(n));
    const images = vendorFiles.filter((f) => f.startsWith(`courses/${id}/images/`));
    courses[id] = [...names, ...cssOf(names), ...images].map((n) => `/${n}`).sort();
  }
  return { core: [...core].filter((n) => !NEVER_PRECACHE.has(n.slice(1))).sort(), shared: [...new Set(shared)].sort(), courses };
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
        ["pages-bridge/.assetsignore", ".assetsignore"],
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

      const { core, shared, courses } = planCaches(bundle, copies.map(([, to]) => to));
      const precache = core;
      this.emitFile({
        type: "asset",
        fileName: COURSE_MANIFEST_FILE,
        source: JSON.stringify({ version: precacheVersion(precache), shared, courses }, null, 2)
      });

      const sw = bundle["sw.js"];
      if (!sw || sw.type !== "chunk") {
        this.error("sw.js chunk missing from bundle");
        return;
      }
      if (/^\s*(import|export)\b|\bimport\s*\(/m.test(sw.code)) {
        this.error("sw.js must be a self-contained classic script (no import/export); keep modules shared with the app out of sw.ts");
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
        assetFileNames: "assets/[name]-[hash][extname]",
        // The ACT and SAT question generators each get their own file, so the course chunks stay inside the single-chunk budget.
        // Each course imports its file statically, so it is loaded and cached with the course.
        codeSplitting: {
          includeDependenciesRecursively: false,
          // The shared ACT helpers sit with the late questions so the two files never import each other, which would break loading.
          groups: [
            { name: "act-math-questions-late", test: /[\\/]courses[\\/]act-math[\\/]generators[\\/](kit|build|util|hard|late|long)\.ts$/, priority: 2 },
            { name: "act-math-figures", test: /[\\/]courses[\\/]act-math[\\/]generators[\\/]figure(-kit|s|s-graphs|s-shapes)\.ts$/, priority: 2 },
            { name: "act-math-questions", test: /[\\/]courses[\\/]act-math[\\/]generators[\\/]/, priority: 1 },
            { name: "sat-math-questions", test: /[\\/]courses[\\/]sat-math[\\/]generators[\\/]/ }
          ]
        }
      }
    }
  }
});
