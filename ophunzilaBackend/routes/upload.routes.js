const express = require("express");
const multer = require("multer");
const path = require("path");
const { protectRoute, requireAdmin } = require("../middleware/auth.middleware");
const { success, error } = require("../utils/response");

const router = express.Router();

// Multer storage config
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    // Save to the `server/uploads` directory
    cb(null, path.join(__dirname, "../uploads"));
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(null, file.fieldname + "-" + uniqueSuffix + ext);
  },
});

// Filter to allow SVGs, JSON (for Lottie), and images
const fileFilter = (req, file, cb) => {
  const allowed = ["image/svg+xml", "application/json", "image/png", "image/jpeg", "image/webp"];
  if (allowed.includes(file.mimetype)) {
    cb(null, true);
  } else {
    // If it's a JSON file uploaded differently, double check ext
    const ext = path.extname(file.originalname).toLowerCase();
    if (ext === ".json" || ext === ".svg") {
      cb(null, true);
    } else {
      cb(new Error("Invalid file type. Only SVGs, JSON, and images are allowed."), false);
    }
  }
};

const upload = multer({ storage, fileFilter, limits: { fileSize: 5 * 1024 * 1024 } }); // 5 MB max

// Only Admins can upload experiment assets
router.post("/experiment-asset", protectRoute, requireAdmin, upload.single("asset"), (req, res) => {
  try {
    if (!req.file) {
      return error(res, "No file uploaded or invalid file format.", 400);
    }
    
    // In production this would be the live server domain, here it's proxied locally through Vite/Express
    const fileUrl = `/uploads/${req.file.filename}`;
    
    return success(res, { url: fileUrl, filename: req.file.filename });
  } catch (err) {
    console.error("File upload error:", err.message);
    return error(res, "File upload failed.", 500);
  }
});

module.exports = router;
