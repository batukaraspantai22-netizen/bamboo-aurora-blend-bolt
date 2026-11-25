#!/usr/bin/env node
/**
 * Nitro bundles `@electric-sql/pglite` into the server function and rewrites
 * its data/wasm URLs to sit beside that bundle, but it does not emit the
 * multi-megabyte binaries. Preview (no DATABASE_URL) then crashes on the
 * first query. Deployed apps use Neon and never open these files.
 *
 * Copy them next to the bundled module after `vite build`. Idempotent.
 */
import { copyFileSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const SRC = join(ROOT, "node_modules/@electric-sql/pglite/dist");
const DEST = join(ROOT, ".vercel/output/functions/__server.func/_libs");
const FILES = ["pglite.data", "pglite.wasm", "initdb.wasm"];

export function copyPgliteAssets() {
  if (!existsSync(DEST)) return false;
  for (const name of FILES) {
    const from = join(SRC, name);
    if (!existsSync(from)) {
      throw new Error(`missing PGLite asset: ${from}`);
    }
    copyFileSync(from, join(DEST, name));
  }
  return true;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const copied = copyPgliteAssets();
  console.log(copied ? "[pglite] assets copied next to the server bundle" : "[pglite] no server bundle yet — skipped");
}
