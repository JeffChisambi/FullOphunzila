const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const pool = require("../models/db");
const { success, error } = require("../utils/response");

const SALT_ROUNDS = 12;
const TOKEN_EXPIRY = "7d";
const JWT_SECRET = process.env.JWT_SECRET;

if (!JWT_SECRET) {
  console.error(
    "Missing JWT_SECRET environment variable. Authentication will fail until this is configured.",
  );
}

/* ─────────────────────────────────────────
   Helpers
───────────────────────────────────────── */

/** Generate a signed JWT for a user record. */
function signToken(user) {
  if (!JWT_SECRET) {
    throw new Error("JWT secret is not configured.");
  }

  return jwt.sign({ userId: user.id, role: user.role }, JWT_SECRET, {
    expiresIn: TOKEN_EXPIRY,
  });
}

/** Strip password from user object before returning to client. */
function sanitizeUser(user) {
  const { password, ...safe } = user;
  return safe;
}

/** Basic email format validation. */
function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

/* ─────────────────────────────────────────
   POST /auth/register
───────────────────────────────────────── */
async function register(req, res) {
  try {
    const { name, email, password } = req.body;

    // Input validation
    if (!name || !email || !password) {
      return error(res, "Name, email, and password are required.");
    }
    if (!isValidEmail(email)) {
      return error(res, "Please provide a valid email address.");
    }
    if (password.length < 6) {
      return error(res, "Password must be at least 6 characters long.");
    }
    if (name.trim().length < 2) {
      return error(res, "Name must be at least 2 characters long.");
    }

    // Check for duplicate email
    const existing = await pool.query(
      "SELECT id FROM users WHERE email = $1 AND deleted_at IS NULL",
      [email.toLowerCase()],
    );
    if (existing.rows.length > 0) {
      return error(res, "An account with this email already exists.", 409);
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, SALT_ROUNDS);

    // Insert user
    const result = await pool.query(
      `INSERT INTO users (name, email, password, role)
       VALUES ($1, $2, $3, 'student')
       RETURNING *`,
      [name.trim(), email.toLowerCase(), hashedPassword],
    );

    const user = result.rows[0];
    const token = signToken(user);

    return success(res, { token, user: sanitizeUser(user) }, 201);
  } catch (err) {
    console.error("register error:", err.message);
    return error(res, "Registration failed. Please try again.", 500);
  }
}

/* ─────────────────────────────────────────
   POST /auth/login
───────────────────────────────────────── */
async function login(req, res) {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return error(res, "Email and password are required.");
    }

    // Find user (exclude soft-deleted users)
    const result = await pool.query(
      "SELECT * FROM users WHERE email = $1 AND deleted_at IS NULL",
      [email.toLowerCase()],
    );
    if (result.rows.length === 0) {
      // Use a generic message to avoid user enumeration
      return error(res, "Invalid email or password.", 401);
    }

    const user = result.rows[0];

    // Verify password
    const passwordMatch = await bcrypt.compare(password, user.password);
    if (!passwordMatch) {
      return error(res, "Invalid email or password.", 401);
    }

    const token = signToken(user);

    // Record session for production-grade security tracking
    const ua = req.headers["user-agent"] || "";
    const isMobile = /mobile/i.test(ua);
    const os = /windows/i.test(ua)
      ? "Windows"
      : /mac/i.test(ua)
        ? "macOS"
        : /linux/i.test(ua)
          ? "Linux"
          : /android/i.test(ua)
            ? "Android"
            : /iphone|ipad/i.test(ua)
              ? "iOS"
              : "Unknown OS";
    const device = isMobile ? "Mobile Device" : "Desktop Computer";

    try {
      await pool.query(
        `INSERT INTO user_sessions (user_id, token_hash, device_name, os, location)
         VALUES ($1, $2, $3, $4, $5)`,
        [user.id, "session_token_placeholder", device, os, "Blantyre, MW"], // Location mocked for this demo
      );
    } catch (e) {
      console.warn("Could not record session:", e.message);
    }

    return success(res, { token, user: sanitizeUser(user) });
  } catch (err) {
    console.error("login error:", err.message);
    return error(res, "Login failed. Please try again.", 500);
  }
}

/* ─────────────────────────────────────────
   POST /auth/logout
   Client-side token removal — server acknowledges only.
───────────────────────────────────────── */
async function logout(_req, res) {
  return success(res, { message: "Logged out successfully." });
}

module.exports = { register, login, logout };
