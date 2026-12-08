// A read-only stand-in for the thoughts worker, for checking the homepage locally (the live worker's CORS
// refuses localhost). Serves /pins and /layout from JSON files saved from the live worker:
//   curl -s https://thoughts.raghavkohli31.workers.dev/pins -o pins.json
//   curl -s https://thoughts.raghavkohli31.workers.dev/layout -o layout.json
//   node scripts/review/mock-api.js pins.json layout.json 8788
//   THOUGHTS_API=http://127.0.0.1:8788 npx @11ty/eleventy --serve
// Anything else answers an empty list. Writes are refused.
const http = require("http");
const fs = require("fs");
const [pinsFile, layoutFile, port = "8788"] = process.argv.slice(2);
const read = (f, d) => { try { return fs.readFileSync(f, "utf8"); } catch (e) { return JSON.stringify(d); } };
http.createServer((req, res) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Content-Type", "application/json");
  if (req.method !== "GET") { res.statusCode = 405; return res.end('{"error":"read only"}'); }
  const u = req.url.split("?")[0];
  if (u === "/pins") return res.end(read(pinsFile, { pins: [] }));
  if (u === "/layout") return res.end(read(layoutFile, { layout: {} }));
  if (u === "/thoughts") return res.end('{"thoughts":[]}');
  res.end("{}");
}).listen(+port, "127.0.0.1", () => console.log("mock api on", port));
