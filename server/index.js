require('dotenv').config();
const express = require("express");
const morgan = require("morgan");
const cors = require("cors");
const path = require("path");
const cookieParser = require("cookie-parser");
const rateLimit = require("express-rate-limit");

const app = express();
const port = process.env.PORT || 3000;

// CORS - chỉ cho phép origin cụ thể
app.use(
  cors({
    origin: process.env.CORS_ORIGIN || "http://localhost:5500",
    methods: ["GET", "POST", "PUT", "DELETE", "PATCH"],
    credentials: true,
  })
);

// Kết nối DB
const db = require("./src/config/database");

// HTTP logger - chỉ dùng 1 format
app.use(morgan(process.env.NODE_ENV === "production" ? "combined" : "dev"));

// Rate limiting - 300 req / 15 phút / IP
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 300,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: { check: false, msg: "Quá nhiều yêu cầu, vui lòng thử lại sau" },
});
app.use(limiter);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(express.static(path.join(__dirname, "public")));

// Routes
const route = require("./routes");
route(app);

// Global error handler
app.use((err, req, res, next) => {
  console.error("Unhandled error:", err);
  res.status(500).json({ check: false, msg: "Lỗi máy chủ" });
});

// Start server
app.listen(port, () => {
  console.log(`App listening on port ${port} [${process.env.NODE_ENV || "development"}]`);
});

module.exports = app;
