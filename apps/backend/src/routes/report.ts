import express, { Request, Response } from "express";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

// ✅ ESM __dirname polyfill
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const reportRouter = express.Router();

/**
 * POST /api/report
 * Generates HTML report from analysis data
 */
reportRouter.post("/", (req: Request, res: Response) => {
  try {
    const reportData = req.body || {};

    // Load HTML template - handle both dev and production paths
    let templatePath = path.join(__dirname, "../templates/reportTemplate.html");
    
    // Fallback for development where templates is at dist/templates
    if (!fs.existsSync(templatePath)) {
      templatePath = path.join(__dirname, "templates/reportTemplate.html");
    }
    
    // Last fallback
    if (!fs.existsSync(templatePath)) {
      templatePath = path.join(process.cwd(), "apps/backend/src/templates/reportTemplate.html");
    }
    if (!fs.existsSync(templatePath)) {
      return res.status(404).json({ error: "Template file not found" });
    }

    let html = fs.readFileSync(templatePath, "utf-8");

    // Inject the report data as JSON - inject BEFORE the main script
    const reportJSON = JSON.stringify(reportData, null, 2);
    html = html.replace(
      "<script>",
      `<script>window.__RAINCHECK_REPORT_DATA__ = ${reportJSON};</script><script>`
    );

    // Send back HTML
    res.setHeader("Content-Type", "text/html");
    res.send(html);
  } catch (error) {
    console.error("❌ Report generation error:", error);
    res.status(500).json({ error: "Failed to generate report" });
  }
});

/**
 * GET /api/report/test
 * Test endpoint
 */
reportRouter.get("/test", (req: Request, res: Response) => {
  res.json({ status: "✅ Report API is working" });
});

export default reportRouter;
