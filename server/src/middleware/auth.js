// ─── Auth Middleware ──────────────────────────────────────────────
// Validates JWT tokens from the Authorization header.
// On success, attaches the decoded user payload to req.user.
// Follows the same pattern as PawsTrack's auth middleware.
// ─────────────────────────────────────────────────────────────────

const jwt = require('jsonwebtoken');

const authenticate = (req, res, next) => {
  try {
    // Extract token from "Bearer <token>" header
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        error: 'Authentication required',
        message: 'Please provide a valid token in the Authorization header',
      });
    }

    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Attach user info to request for downstream use
    req.user = {
      id: decoded.id,
      username: decoded.username,
      penName: decoded.penName,
    };

    next();
  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      return res.status(401).json({
        error: 'Token expired',
        message: 'Your session has expired. Please sign in again.',
      });
    }
    return res.status(401).json({
      error: 'Invalid token',
      message: 'The provided authentication token is invalid.',
    });
  }
};

// Optional auth — doesn't block, just attaches user if token present
// Used for routes that behave differently for logged-in vs anonymous users
// (e.g., Showcase view showing edit buttons only for the author)
const optionalAuth = (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
      const token = authHeader.split(' ')[1];
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      req.user = {
        id: decoded.id,
        username: decoded.username,
        penName: decoded.penName,
      };
    }
  } catch {
    // Silently continue — user just won't be authenticated
  }
  next();
};

module.exports = { authenticate, optionalAuth };
