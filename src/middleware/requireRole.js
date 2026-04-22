/**
 * Middleware factory: Restrict access to specific roles.
 * Must be used AFTER the authenticate middleware.
 */
function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ error: 'Authentication required' });
    }
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        error: 'Access denied',
        message: `This action requires one of these roles: ${roles.join(', ')}`,
      });
    }
    next();
  };
}

const requireAdmin = requireRole('admin');
const requireEmployee = requireRole('employee');
const requireAny = requireRole('admin', 'employee');

module.exports = { requireRole, requireAdmin, requireEmployee, requireAny };
