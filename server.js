const http = require("http");
const fs = require("fs");
const path = require("path");

const root = __dirname;
const types = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".svg": "image/svg+xml",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".woff2": "font/woff2",
  ".txt": "text/plain; charset=utf-8",
  ".xml": "application/xml; charset=utf-8",
};

function send(res, code, body, type) {
  res.writeHead(code, {
    "Content-Type": type || "text/plain; charset=utf-8",
    "Cache-Control": "no-store",
  });
  res.end(body);
}

const server = http.createServer((req, res) => {
  const url = decodeURIComponent((req.url || "/").split("?")[0]);
  if (url === "/contact" || url === "/contact/" || url === "/contact/index.html") {
    res.writeHead(301, { Location: "/sponsors", "Cache-Control": "no-store" });
    res.end();
    return;
  }
  let rel = url === "/" ? "/index.html" : url;
  if (rel.endsWith("/")) rel += "index.html";
  let file = path.resolve(root, "." + rel);
  if (!file.startsWith(root)) return send(res, 403, "Forbidden");
  fs.stat(file, (err, stat) => {
    if (!err && stat.isDirectory()) file = path.join(file, "index.html");
    else if (err && !path.extname(file)) file = path.join(file, "index.html");
    fs.readFile(file, (readErr, data) => {
      if (readErr) {
        fs.readFile(path.join(root, "404.html"), (missErr, page) => {
          if (missErr) return send(res, 404, "Not found");
          send(res, 404, page, types[".html"]);
        });
        return;
      }
      send(res, 200, data, types[path.extname(file).toLowerCase()] || "application/octet-stream");
    });
  });
});

server.listen(4174, "127.0.0.1", () => {
  console.log("preview http://127.0.0.1:4174");
});
