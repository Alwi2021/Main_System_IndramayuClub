import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import cors from "cors";
import dotenv from "dotenv";

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(cors());
  app.use(express.json());

  // API Endpoint for Spreadsheet Sync
  app.post("/api/sync/spreadsheet", async (req, res) => {
    const data = req.body;
    const webhookUrl = process.env.SPREADSHEET_WEBHOOK_URL;

    if (webhookUrl) {
      try {
        await fetch(webhookUrl, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(data)
        });
        res.json({ status: "success", message: "Data tersinkron ke Spreadsheet." });
      } catch (error) {
        console.error("Spreadsheet Sync Error:", error);
        res.status(500).json({ status: "error", message: "Gagal sinkron ke Spreadsheet." });
      }
    } else {
      res.status(400).json({ status: "error", message: "Webhook Spreadsheet belum dikonfigurasi." });
    }
  });

  // API Endpoint for Termux Sync
  app.post("/api/termux/sync", (req, res) => {
    const data = req.body;
    console.log("Termux Sync Received:", data);
    res.json({ 
      status: "success", 
      message: "Salam Makrifat diterima di Nur Server.",
      server_time: new Date().toISOString()
    });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
