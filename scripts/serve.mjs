// Serves dist/ the way Vercel does for this project: vercel.json headers, SPA fallback.
// Used by the browser tests so CSP and routing are checked before deploy. No /api functions.
import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { extname, join, normalize } from "node:path";

const root = join(process.cwd(), "dist");
const config = JSON.parse(await readFile("vercel.json", "utf8"));
const types = {
  ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css",
  ".json": "application/json", ".svg": "image/svg+xml", ".woff2": "font/woff2",
  ".webmanifest": "application/manifest+json", ".png": "image/png", ".xml": "application/xml",
  ".txt": "text/plain",
};
const pattern = (source) => new RegExp("^" + source.replace("(.*)", ".*") + "$");
const port = Number(process.argv[2] || 4174);

createServer(async (req, res) => {
  const path = decodeURIComponent(new URL(req.url, "http://x").pathname);
  for (const rule of config.headers)
    if (pattern(rule.source).test(path))
      for (const { key, value } of rule.headers) res.setHeader(key, value);
  if (path.startsWith("/api/") || path.startsWith("/rates/")) {
    res.writeHead(502, { "Content-Type": "application/json" });
    return res.end('{"error":"not available in static server"}');
  }
  let file = join(root, normalize(path));
  if (!file.startsWith(root)) return res.writeHead(403).end();
  try {
    if (!(await stat(file)).isFile()) throw 0;
  } catch {
    file = join(root, "index.html");
  }
  res.writeHead(200, { "Content-Type": types[extname(file)] || "application/octet-stream" });
  res.end(await readFile(file));
}).listen(port, () => console.log("dist on http://localhost:" + port));
