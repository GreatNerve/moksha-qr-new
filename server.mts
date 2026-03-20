import { createServer } from "https";
import { parse } from "url";
import next from "next";
import { readFileSync, existsSync } from "fs";
import { join, dirname } from "path";
import { fileURLToPath } from "url";
import { networkInterfaces, hostname } from "os";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const port = parseInt(process.env.PORT ?? "3000", 10);
const keyPath = join(__dirname, "certs", "key.pem");
const certPath = join(__dirname, "certs", "cert.pem");

if (!existsSync(keyPath) || !existsSync(certPath)) {
  console.error("  certs/key.pem or certs/cert.pem not found.");
  console.error("  Run: .\\mkcert.exe -key-file certs/key.pem -cert-file certs/cert.pem localhost 127.0.0.1 YOUR_IP");
  process.exit(1);
}

const app = next({ dev: false, hostname: "0.0.0.0", port });
const handle = app.getRequestHandler();

await app.prepare();

createServer(
  { key: readFileSync(keyPath), cert: readFileSync(certPath) },
  (req, res) => {
    handle(req, res, parse(req.url ?? "/", true));
  }
).listen(port, "0.0.0.0", () => {
  const host = hostname();
  const nets = networkInterfaces();
  const ips: string[] = [];

  for (const iface of Object.values(nets)) {
    for (const net of iface ?? []) {
      if (net.family === "IPv4" && !net.internal) {
        ips.push(net.address);
      }
    }
  }

  console.log(`\n▲ Moksha QR — Production HTTPS\n`);
  console.log(`  Hostname : ${host}`);
  console.log(`  Local    : https://localhost:${port}`);
  for (const ip of ips) {
    console.log(`  Network  : https://${ip}:${port}`);
  }
  console.log();
});
