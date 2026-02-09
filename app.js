const express = require("express");
const path = require("path");
const http = require("http");
const https = require("https");
const net = require("net");

const app = express();

app.use(express.json());

// API routes
const categoryRoutes = require("./routes/categories.routes");
// Categories were originally mounted under /api/categories.
// Many frontend pages (and older clients) expect /categories, so we expose both.
app.use("/api/categories", categoryRoutes);
app.use("/categories", categoryRoutes);

const ordersRoutes = require("./routes/orders.routes");
app.use("/orders", ordersRoutes);

const productsRoutes = require("./routes/products.routes");
app.use("/products", productsRoutes);

const authRoutes = require("./routes/auth.routes");
app.use("/auth", authRoutes);

const statsRoutes = require("./routes/stats.routes");
app.use("/stats", statsRoutes);

// Image proxy (helps when external hosts block hotlinking or redirects)
// Usage: /img-proxy?u=https%3A%2F%2Fexample.com%2Fimg.jpg
// Blocks private/loopback hosts to reduce SSRF risk.
app.get("/img-proxy", (req, res) => {
  const raw = String(req.query.u || "").trim();
  if (!raw) return res.status(400).send("Missing 'u' query parameter");

  let url;
  try {
    url = new URL(raw);
  } catch {
    return res.status(400).send("Invalid URL");
  }

  if (!/^https?:$/.test(url.protocol)) {
    return res.status(403).send("Protocol not allowed");
  }

  // Basic SSRF protection: deny localhost + private IP ranges.
  const host = String(url.hostname || "").toLowerCase();
  const ipType = net.isIP(host);

  const isPrivateIp = (ip) => {
    // IPv4 private/loopback/link-local
    if (net.isIPv4(ip)) {
      const parts = ip.split(".").map((n) => parseInt(n, 10));
      const [a, b] = parts;
      if (a === 10) return true;
      if (a === 127) return true;
      if (a === 0) return true;
      if (a === 169 && b === 254) return true;
      if (a === 172 && b >= 16 && b <= 31) return true;
      if (a === 192 && b === 168) return true;
      return false;
    }

    // IPv6 loopback, unique local, link-local
    if (net.isIPv6(ip)) {
      const s = ip.toLowerCase();
      if (s === "::1") return true;
      if (s.startsWith("fc") || s.startsWith("fd")) return true; // ULA
      if (s.startsWith("fe80")) return true; // link-local
      return false;
    }

    return false;
  };

  if (host === "localhost" || host.endsWith(".localhost") || host.endsWith(".local")) {
    return res.status(403).send("Host not allowed");
  }

  if (ipType && isPrivateIp(host)) {
    return res.status(403).send("Host not allowed");
  }

  const fetch = (u, redirectsLeft = 5) => {
    const lib = u.protocol === "https:" ? https : http;
    const req2 = lib.get(
      u,
      {
        headers: {
          // Some CDNs block unknown user agents or require accept headers
          "User-Agent": "ADBStore/1.0 (+local dev)",
          Accept: "image/avif,image/webp,image/apng,image/*,*/*;q=0.8"
        }
      },
      (r) => {
        const status = r.statusCode || 0;
        const loc = r.headers.location;

        if (status >= 300 && status < 400 && loc && redirectsLeft > 0) {
          try {
            const next = new URL(loc, u);
            return fetch(next, redirectsLeft - 1);
          } catch {
            res.status(502).send("Bad redirect");
            return;
          }
        }

        if (status < 200 || status >= 300) {
          res.status(502).send("Upstream error");
          return;
        }

        // Cache aggressively (demo images)
        res.setHeader("Cache-Control", "public, max-age=86400");
        if (r.headers["content-type"]) res.setHeader("Content-Type", r.headers["content-type"]);
        r.pipe(res);
      }
    );

    req2.on("error", () => {
      if (!res.headersSent) res.status(502).send("Proxy request failed");
    });
  };

  fetch(url);
});

// Frontend (static) — В САМОМ КОНЦЕ
app.use(express.static(path.join(__dirname, "frontend")));

app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "frontend", "index.html"));
});

module.exports = app;
