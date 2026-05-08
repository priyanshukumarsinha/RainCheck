import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import reportRoute from "./routes/report.js"; // 👈 .js required in ESM!

dotenv.config();

const app = express();

// ✅ Middleware
app.use(cors());
app.use(express.json({ limit: "50mb" })); // Allow larger payloads for report data
app.use(express.urlencoded({ limit: "50mb", extended: true }));

app.get("/", (req, res) => {
  res.json({ 
    status: "✅ RainCheck Backend is running",
    endpoints: {
      reportGeneration: "POST /api/report",
      testReport: "GET /api/report/test"
    }
  });
});

app.use("/api/report", reportRoute);

// ✅ Error handling
app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error("❌ Server error:", err);
  res.status(err.status || 500).json({ error: err.message || "Internal server error" });
});

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => {
  console.log(`✅ Server running at http://localhost:${PORT}`);
});
