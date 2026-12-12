/** Static local preview only; no browser launch or writes. */
import assert from "node:assert/strict";
import http from "node:http";
import { readFile, realpath, stat } from "node:fs/promises";
import { resolve, join, extname } from "node:path";
const [rootArg, portArg = "0"] = process.argv.slice(2);
assert(rootArg, "Usage: node serve-review-room.mjs BUILT_SITE [PORT]");
const root = await realpath(resolve(rootArg));
const port = Number(portArg);
assert(Number.isInteger(port) && port >= 0 && port <= 65535);
const types = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript",
  ".mjs": "text/javascript",
  ".json": "application/json",
  ".css": "text/css",
  ".png": "image/png",
  ".glb": "model/gltf-binary",
  ".txt": "text/plain",
};
const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url, "http://localhost"),
      path = resolve(join(root, decodeURIComponent(url.pathname)));
    assert(path === root || path.startsWith(root + "/"));
    const target = await realpath(
      (await stat(path)).isDirectory() ? join(path, "index.html") : path,
    );
    assert(target.startsWith(root + "/"));
    res.writeHead(200, {
      "content-type": types[extname(target)] ?? "application/octet-stream",
      "cache-control": "no-store",
    });
    res.end(await readFile(target));
  } catch {
    res.writeHead(404);
    res.end("Not found");
  }
});
server.listen(port, "0.0.0.0", () =>
  console.log(JSON.stringify({ port: server.address().port, root })),
);
for (const signal of ["SIGINT", "SIGTERM"])
  process.on(signal, () => server.close());
