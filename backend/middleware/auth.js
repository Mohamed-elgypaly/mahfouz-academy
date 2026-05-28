// middleware/auth.js
// ╔══════════════════════════════════════════════════════════════╗
// ║  MAHFOUZ ACADEMY — AUTH MIDDLEWARE                          ║
// ║  Verifies Firebase ID tokens sent in Authorization header   ║
// ╚══════════════════════════════════════════════════════════════╝

const { auth } = require('../config/firebase');

/**
 * Verifies the Firebase ID token in the Authorization header.
 * Attaches decoded user to req.user on success.
 */
async function verifyToken(req, res, next) {
  const header = req.headers.authorization || '';
  const token  = header.startsWith('Bearer ') ? header.slice(7) : null;

  if (!token) {
    return res.status(401).json({ error: 'Missing authorization token' });
  }

  try {
    const decoded = await auth.verifyIdToken(token);
    req.user = {
      uid:   decoded.uid,
      email: decoded.email,
      role:  decoded.role || 'student',      // custom claim set at login
    };
    next();
  } catch (err) {
    console.error('Token verification failed:', err.code || err.message);
    return res.status(401).json({ error: 'Invalid or expired token' });
  }
}

/**
 * Optional auth — continues even without a token (for public routes
 * that also serve richer data when authenticated).
 */
async function optionalToken(req, res, next) {
  const header = req.headers.authorization || '';
  const token  = header.startsWith('Bearer ') ? header.slice(7) : null;

  if (!token) return next();

  try {
    const decoded = await auth.verifyIdToken(token);
    req.user = { uid: decoded.uid, email: decoded.email, role: decoded.role || 'student' };
  } catch {
    // silently ignore invalid token for optional auth routes
  }
  next();
}

/**
 * Role-gate middleware factory.
 * Usage:  router.get('/admin-only', verifyToken, requireRole('admin'), handler)
 */
function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ error: 'Authentication required' });
    }
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        error: `Access denied — requires role: ${roles.join(' or ')}`,
      });
    }
    next();
  };
}

module.exports = { verifyToken, optionalToken, requireRole };
