const jwt = require("jsonwebtoken");

/**
 * Verifies JWT token from Authorization header.
 * Attaches { id, email, name } to req.user on success.
 */
function authMiddleware(req, res, next) {
  const header = req.headers.authorization;
  if (!header || !header.startsWith("Bearer ")) {
    return res.status(401).json({ error: "Unauthorized: no token provided" });
  }

  const token = header.slice(7);
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = { id: decoded.sub || decoded.id, email: decoded.email, name: decoded.name };
    next();
  } catch (err) {
    return res.status(401).json({ error: "Unauthorized: invalid or expired token" });
  }
}

/**
 * Optional auth: attaches user if token present, otherwise continues as guest.
 */
function optionalAuth(req, res, next) {
  const header = req.headers.authorization;
  if (!header || !header.startsWith("Bearer ")) return next();

  const token = header.slice(7);
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = { id: decoded.sub || decoded.id, email: decoded.email, name: decoded.name };
  } catch (_) {
    // guest — continue
  }
  next();
}

module.exports = { authMiddleware, optionalAuth };
