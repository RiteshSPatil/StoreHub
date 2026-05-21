// Middleware to limit access based on user role
function roleGate(...permittedRoles) {
  return (req, res, next) => {
    if (!req.identity) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required before role verification.',
      });
    }

    const currentRole = req.identity.role;

    if (!permittedRoles.includes(currentRole)) {
      return res.status(403).json({
        success: false,
        message: `Access restricted. Required role(s): ${permittedRoles.join(', ')}.`,
      });
    }

    next();
  };
}

module.exports = roleGate;
