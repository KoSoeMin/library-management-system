const express = require("express");
const multer = require("multer");
const cors = require("cors");
const path = require("path");
const fs = require("fs");
const { randomUUID } = require("crypto");
const { applicationDefault, initializeApp } = require("firebase-admin/app");
const { getAuth } = require("firebase-admin/auth");

const app = express();
const allowedOrigins = (process.env.UPLOAD_ALLOWED_ORIGINS || "http://localhost:5173")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(cors({
  origin: allowedOrigins,
  methods: ["GET", "POST"],
  allowedHeaders: ["Authorization", "Content-Type"],
}));

initializeApp({
  credential: applicationDefault(),
  projectId: process.env.FIREBASE_PROJECT_ID || "library-app-dec93",
});

// Ensure the local uploads folder exists
const uploadDir = path.join(__dirname, "uploads");
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir);
}

// Serve the uploaded files statically so React can display them
app.use("/uploads", express.static(uploadDir));

const imageExtensions = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
  "image/gif": ".gif",
};

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const userUploadDir = path.join(uploadDir, req.uploadUserId);
    fs.mkdir(userUploadDir, { recursive: true }, (error) => cb(error, userUploadDir));
  },
  filename: (req, file, cb) => cb(null, `${randomUUID()}${imageExtensions[file.mimetype]}`),
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (!imageExtensions[file.mimetype]) {
      const error = new Error("Only JPEG, PNG, WebP, and GIF cover images are allowed.");
      error.status = 400;
      return cb(error);
    }
    cb(null, true);
  },
});

const authenticateUpload = async (req, res, next) => {
  const authorization = req.get("authorization") || "";
  const match = /^Bearer\s+(\S+)$/i.exec(authorization);
  if (!match) {
    return res.status(401).json({ error: "A valid Firebase ID token is required." });
  }

  try {
    const decodedToken = await getAuth().verifyIdToken(match[1]);
    req.uploadUserId = decodedToken.uid;
    return next();
  } catch (error) {
    if (["auth/argument-error", "auth/id-token-expired", "auth/id-token-revoked", "auth/invalid-id-token"].includes(error.code)) {
      return res.status(401).json({ error: "A valid Firebase ID token is required." });
    }
    return next(error);
  }
};

app.post("/upload", authenticateUpload, upload.single("file"), (req, res) => {
  if (!req.file) return res.status(400).json({ error: "No file uploaded" });

  const fileUrl = `/uploads/${req.uploadUserId}/${req.file.filename}`;
  res.json({ fileUrl, fileName: req.file.filename });
});

app.use((error, req, res, next) => {
  if (res.headersSent) return next(error);
  const status = error instanceof multer.MulterError
    ? (error.code === "LIMIT_FILE_SIZE" ? 413 : 400)
    : (error.status || 500);
  if (status >= 500) console.error(error);
  res.status(status).json({ error: status >= 500 ? "Upload service failed." : error.message });
});

app.listen(5000, () => console.log("Upload server running on port 5000"));
