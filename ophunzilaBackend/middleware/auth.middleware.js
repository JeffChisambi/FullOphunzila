const jwt = require("jsonwebtoken");
const { error } = require("../utils/response");

/**
 * protectRoute — verifies the Bearer JWT and attaches `req.user`.
 * Must be used before any protected route handler.
 */
function protectRoute(req, res, next) {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return error(res, "No token provided. Please sign in.", 401);
  }

  const token = authHeader.split(" ")[1];

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    // Attach decoded payload { userId, role } to request object
    req.user = decoded;
    next();
  } catch (err) {
    if (err.name === "TokenExpiredError") {
      return error(res, "Session expired. Please sign in again.", 401);
    }
    return error(res, "Invalid token. Please sign in.", 401);
  }
}

/**
 * requireAdmin — must be used AFTER protectRoute.
 * Rejects requests from non-admin users.
 */
function requireAdmin(req, res, next) {
  if (!req.user || req.user.role !== "admin") {
    return error(res, "Access denied. Admins only.", 403);
  }
  next();
}

module.exports = { protectRoute, requireAdmin };
