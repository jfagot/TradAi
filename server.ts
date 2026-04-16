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
  let kbEntries = Array.from({ length: 25 }, (_, i) => ({
    id: i + 1,
    sourceText: i % 2 === 0 ? "Welcome to Linguist" : "Add item to your cart",
    targetText: i % 2 === 0 ? "Bienvenue sur Linguist" : "Ajouter au panier",
    sourceLang: "en",
    targetLang: "fr",
    importedFrom: i < 10 ? "marketing_v1.sdltm" : "catalog_winter.sdltm",
    createdAt: new Date().toISOString()
  }));

  // --- API ROUTES ---

  // Translation Jobs
  app.post("/api/translate/jobs", (req, res) => {
    const jobId = Math.random().toString(36).substring(7);
    const newJob = {
      jobId,
      status: "awaiting_column_review",
      columns: [
        { index: 0, header: "SKU", translatable: false },
        { index: 1, header: "Product Name", translatable: true },
        { index: 2, header: "Full Description", translatable: true },
        { index: 3, header: "Price", translatable: false }
      ],
      progress: { total: 0, kb: 0, llm: 0, message: "Initialisation..." },
      tokenUsage: { promptTokens: null, completionTokens: null },
      downloads: {},
      createdAt: new Date().toISOString()
    };
    jobs.push(newJob);
    res.json(newJob);
  });

  app.get("/api/translate/jobs/:jobId", (req, res) => {
    const job = jobs.find(j => j.jobId === req.params.jobId);
    if (!job) return res.status(404).json({ error: "Job not found" });
    
    if (job.status === "translating") {
      job.progress.total += 10;
      job.progress.kb += 5;
      job.progress.llm += 5;
      job.progress.message = `Traitement du segment ${Math.round(job.progress.total * 2)} ...`;
      
      if (job.progress.total >= 100) {
        job.status = "pending_review";
        job.progress.total = 100;
        job.tokenUsage = { promptTokens: 1250, completionTokens: 450 };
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
      job.status = "translating";
      job.selectedColumns = req.body.selectedColumns; // number[]
    }
    res.json({ status: "ok" });
  });

  app.get("/api/kb/entries", (req, res) => {
    const { offset = 0, limit = 10, search = "" } = req.query;
    const filtered = kbEntries.filter(e => 
      e.sourceText.toLowerCase().includes(String(search).toLowerCase()) ||
      e.targetText.toLowerCase().includes(String(search).toLowerCase())
    );
    res.json({
      total: filtered.length,
      entries: filtered.slice(Number(offset), Number(offset) + Number(limit))
    });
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
