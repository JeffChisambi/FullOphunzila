require("dotenv").config();
const express = require("express");
const path = require("path");
const cors = require("cors");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");
const pool = require("./models/db");
const runMigration = require("./models/migrate");
const initCronJobs = require("./jobs/cron");

const authRoutes = require("./routes/auth.routes");
const userRoutes = require("./routes/user.routes");
const levelRoutes = require("./routes/levels.routes");
const courseRoutes = require("./routes/courses.routes");
const lessonRoutes = require("./routes/lessons.routes");
const paymentRoutes = require("./routes/payments.routes");
const adminRoutes = require("./routes/admin.routes");
const quizRoutes = require("./routes/quizzes.routes");
const topicsRoutes = require("./routes/topics.routes");
const subtopicsRoutes = require("./routes/subtopics.routes");
const explanationsRoutes = require("./routes/explanations.routes");
const scheduleRoutes = require("./routes/schedule.routes");
const uploadRoutes = require("./routes/upload.routes");
const discussionRoutes = require("./routes/discussion.routes");
const aiTutorRoutes = require("./routes/ai-tutor.routes");

const http = require("http");
const { initSocket } = require("./services/socket.service");

const app = express();
const server = http.createServer(app);
const PORT = process.env.PORT || 3001;

/* -- Security headers (helmet) -- */
app.use(
  helmet({
    crossOriginEmbedderPolicy: false,
    contentSecurityPolicy: false,
  }),
);

/* -- Rate limiting -- */
const globalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 300,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many requests, please try again later.",
  },
});

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many login attempts, please try again after 15 minutes.",
  },
});

app.use(globalLimiter);

/* -- Request logger -- */
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.url}`);
  next();
});

/* -- CORS -- */
const REPLIT_ORIGIN_RE = /^https?:\/\/([a-zA-Z0-9-]+\.)+replit\.dev(:\d+)?$/;
const ALLOWED_ORIGINS = [
  "http://localhost:5000",
  "https://ophunzila.magengrim.com",
  "http://localhost:5173",
  "http://127.0.0.1:5173",
  "http://localhost:3000",
  
];

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin) return callback(null, true);
      if (ALLOWED_ORIGINS.includes(origin) || REPLIT_ORIGIN_RE.test(origin)) {
        return callback(null, true);
      }
      callback(new Error(`CORS: origin '${origin}' not allowed`));
    },
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  }),
);

app.use(express.json({ limit: "3mb" }));
app.use(express.urlencoded({ extended: false }));

app.use((err, _req, res, next) => {
  const message = typeof err.message === "string" ? err.message : "";
  const isJsonParseError =
    err instanceof SyntaxError ||
    err.type === "entity.parse.failed" ||
    message.toLowerCase().includes("unexpected token") ||
    message.toLowerCase().includes("unexpected end of json") ||
    message.toLowerCase().includes("expected property name") ||
    message.toLowerCase().includes("end of input");

  if (isJsonParseError) {
    console.error("JSON parse error:", err.message);
    return res.status(400).json({
      success: false,
      message: "Invalid JSON body in request.",
    });
  }

  next(err);
});

app.use("/favicon.ico", (_req, res) => res.status(204).end());
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

/* -- Auth routes — stricter rate limit -- */
app.use("/auth", authLimiter, authRoutes);

/* -- API routes -- */
app.use("/users", userRoutes);
app.use("/levels", levelRoutes);
app.use("/courses", courseRoutes);
app.use("/lessons", lessonRoutes);
app.use("/payments", paymentRoutes);
app.use("/admin", adminRoutes);
app.use("/quizzes", quizRoutes);
app.use("/topics", topicsRoutes);
app.use("/subtopics", subtopicsRoutes);
app.use("/explanations", explanationsRoutes);
app.use("/schedule", scheduleRoutes);
app.use("/upload", uploadRoutes);
app.use("/discussions", discussionRoutes);
app.use("/ai-tutor", aiTutorRoutes);

app.get("/ping", (_req, res) => {
  res.send("pong");
});

app.get("/health", async (_req, res) => {
  try {
    await pool.query("SELECT 1");
    res.json({ success: true, data: { status: "ok", db: "connected" } });
  } catch (err) {
    console.error("Health check DB error:", err.message);
    res.status(503).json({ success: false, message: "Database unavailable" });
  }
});

app.use((_req, res) => {
  res.status(404).json({ success: false, message: "Route not found." });
});

app.use((err, _req, res, _next) => {
  console.error("Unhandled error:", err.message);
  res.status(500).json({ success: false, message: "Internal server error." });
});

initSocket(server);

process.on("unhandledRejection", (reason) => {
  console.error("Unhandled promise rejection:", reason);
});
process.on("uncaughtException", (err) => {
  console.error("Uncaught exception:", err.message);
});

server.listen(PORT, async () => {
  console.log(
    `MSCE Learn API (with WebSockets) running on port ${PORT}`,
  );
  await runMigration();
  initCronJobs();
});
