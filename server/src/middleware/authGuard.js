const { crackToken } = require('../helpers/tokenForge');

// Auth middleware to check token and add payload to req.identity
const authGuard = (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({
      success: false,
      message: 'Access denied. No credentials provided.',
    });
  }

  const rawToken = authHeader.split(' ')[1];

  try {
    const decoded = crackToken(rawToken);
    req.identity = {
      userId: decoded.uid,
      email: decoded.email,
      role: decoded.role,
    };
    next();
  } catch (tokenError) {
    return res.status(401).json({
      success: false,
      message: 'Invalid or expired credentials.',
    });
  }
}

module.exports = authGuard;
