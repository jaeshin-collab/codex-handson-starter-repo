const fs = require("fs");
const http = require("http");
const path = require("path");
const { build } = require("./build");

const distDir = path.resolve(__dirname, "..", "dist");
const port = process.env.PORT || 5173;

const mimeTypes = {
  ".html": "text/html",
  ".js": "text/javascript",
  ".css": "text/css",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".svg": "image/svg+xml",
  ".json": "application/json",
};

build();

const server = http.createServer((req, res) => {
  const safePath = req.url.split("?")[0].replace(/^\/+/, "");
  const requestedPath = safePath === "" ? "index.html" : safePath;
  const absolutePath = path.join(distDir, requestedPath);

  if (!absolutePath.startsWith(distDir)) {
    res.writeHead(400);
    res.end("Bad Request");
    return;
  }

  fs.readFile(absolutePath, (error, data) => {
    if (error) {
      res.writeHead(404);
      res.end("Not Found");
      return;
    }

    const ext = path.extname(absolutePath).toLowerCase();
    res.writeHead(200, { "Content-Type": mimeTypes[ext] || "application/octet-stream" });
    res.end(data);
  });
});

server.listen(port, "0.0.0.0", () => {
  console.log(`Development server running at http://localhost:${port}`);
});
