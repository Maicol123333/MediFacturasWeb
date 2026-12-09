const http = require("http");
const fs = require("fs");
const path = require("path");

const ROOT = path.resolve(__dirname, "..", "..");

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".svg": "image/svg+xml"
};

// Levanta un servidor estático temporal en un puerto libre para las pruebas E2E
function iniciarServidor() {
  return new Promise((resolve, reject) => {
    const server = http.createServer((req, res) => {
      const urlLimpia = (req.url || "/").split("?")[0];
      const rutaRelativa = urlLimpia === "/" ? "index.html" : urlLimpia.replace(/^\/+/, "");
      const rutaArchivo = path.join(ROOT, rutaRelativa);

      if (!rutaArchivo.startsWith(ROOT)) {
        res.writeHead(403);
        return res.end("Acceso denegado");
      }

      fs.readFile(rutaArchivo, (err, contenido) => {
        if (err) {
          res.writeHead(404);
          return res.end("No encontrado");
        }
        const ext = path.extname(rutaArchivo).toLowerCase();
        res.writeHead(200, { "Content-Type": MIME_TYPES[ext] || "application/octet-stream" });
        res.end(contenido);
      });
    });

    server.on("error", reject);
    server.listen(0, "127.0.0.1", () => {
      const { port } = server.address();
      resolve({ server, url: `http://127.0.0.1:${port}` });
    });
  });
}

function detenerServidor(server) {
  return new Promise((resolve) => {
    if (!server) return resolve();
    server.close(() => resolve());
  });
}

module.exports = { iniciarServidor, detenerServidor };
