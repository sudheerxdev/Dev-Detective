import { readdir } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import express from "express";

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const API_ROOT = path.join(ROOT, "api");
const app = express();
const port = Number(process.env.PORT) || 3000;

app.disable("x-powered-by");

app.get("/health", (_req, res) => {
  res.status(200).json({ status: "ok" });
});

await mountApiRoutes();

app.use("/Images", express.static(path.join(ROOT, "Images")));
app.use("/src", express.static(path.join(ROOT, "src")));

const publicRootFiles = new Set([
  "",
  "analyzer.html",
  "googlef0d9f35cca9573af.html",
  "index.html",
  "landing.css",
  "landing.html",
  "landing.js",
  "manifest.json",
  "style.css",
  "sw.js"
]);

app.use((req, res, next) => {
  if (!publicRootFiles.has(req.path.slice(1))) {
    return next();
  }

  return express.static(ROOT, { dotfiles: "deny" })(req, res, next);
});

app.use((error, _req, res, next) => {
  console.error("Request failed:", error);
  if (res.headersSent) {
    return next(error);
  }
  res.status(500).json({ error: "Internal server error." });
});

app.listen(port, "0.0.0.0", () => {
  console.log(`DevDetective server listening on port ${port}`);
});

async function mountApiRoutes(directory = API_ROOT) {
  const entries = await readdir(directory, { withFileTypes: true });

  for (const entry of entries) {
    if (entry.name.startsWith("_") || entry.name.startsWith(".")) {
      continue;
    }

    const filePath = path.join(directory, entry.name);
    if (entry.isDirectory()) {
      await mountApiRoutes(filePath);
      continue;
    }
    if (!entry.isFile() || !entry.name.endsWith(".js")) {
      continue;
    }

    const relativePath = path.relative(API_ROOT, filePath);
    const routeName = relativePath
      .split(path.sep)
      .join("/")
      .replace(/\.js$/, "")
      .replace(/\/index$/, "");
    const routePath = routeName ? `/api/${routeName}` : "/api";
    const { default: handler } = await import(pathToFileURL(filePath).href);

    if (typeof handler !== "function") {
      throw new TypeError(`API endpoint ${relativePath} must have a default handler export.`);
    }

    app.all(routePath, (req, res, next) => {
      Promise.resolve(handler(req, res)).catch(next);
    });
  }
}
