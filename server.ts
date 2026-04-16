import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // --- MOCK DATABASE ---
  let jobs: any[] = [];
  let kbEntries = [
    { id: 1, source: "Welcome", target: "Bienvenue", sourceLang: "en", targetLang: "fr", importedFrom: "initial_import.sdltm", createdAt: new Date().toISOString() },
    { id: 2, source: "Add to cart", target: "Ajouter au panier", sourceLang: "en", targetLang: "fr", importedFrom: "marketing_v1.sdltm", createdAt: new Date().toISOString() }
  ];

  // --- API ROUTES ---

  // Translation Jobs
  app.post("/api/translate/jobs", (req, res) => {
    const jobId = Math.random().toString(36).substring(7);
    const newJob = {
      jobId,
      status: "awaiting_column_review",
      columns: [
        { name: "ID", sample: "SKU-123", isLikelyTranslatable: false },
        { name: "Product Name", sample: "Winter Jacket", isLikelyTranslatable: true },
        { name: "Description", sample: "Warm and cozy jacket for winter sports.", isLikelyTranslatable: true },
        { name: "Price", sample: "129.99", isLikelyTranslatable: false }
      ],
      progress: 0,
      tokenUsage: 0,
      downloads: {}
    };
    jobs.push(newJob);
    res.json(newJob);
  });

  app.get("/api/translate/jobs/:jobId", (req, res) => {
    const job = jobs.find(j => j.jobId === req.params.jobId);
    if (!job) return res.status(404).json({ error: "Job not found" });
    
    // Simulate progression if processing
    if (job.status === "processing") {
      job.progress += 10;
      if (job.progress >= 100) {
        job.status = "awaiting_review";
        job.progress = 100;
        job.tokenUsage = 1250;
        job.downloads = {
          review: `/api/translate/jobs/${job.jobId}/download/review`,
          translated: `/api/translate/jobs/${job.jobId}/download/translated`
        };
      }
    }
    
    res.json(job);
  });

  app.post("/api/translate/jobs/:jobId/columns", (req, res) => {
    const job = jobs.find(j => j.jobId === req.params.jobId);
    if (job) {
      job.status = "processing";
      job.selectedColumns = req.body.selectedColumns;
    }
    res.json({ status: "ok" });
  });

  app.get("/api/kb/entries", (req, res) => {
    res.json(kbEntries);
  });

  app.get("/api/kb/count", (req, res) => {
    res.json({ count: kbEntries.length });
  });

  app.get("/api/kb/language-pairs", (req, res) => {
    res.json([{ source: "en", target: "fr" }, { source: "en", target: "es" }]);
  });

  app.post("/api/kb/import", (req, res) => {
    const importId = "import-" + Math.random().toString(36).substring(7);
    res.json({ importId });
  });

  app.get("/api/kb/import/:importId/progress", (req, res) => {
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    
    let progress = 0;
    const interval = setInterval(() => {
      progress += 20;
      res.write(`data: ${JSON.stringify({ progress, status: progress >= 100 ? "completed" : "importing" })}\n\n`);
      if (progress >= 100) {
        clearInterval(interval);
        res.end();
      }
    }, 1000);
  });

  // --- VITE MIDDLEWARE ---
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
