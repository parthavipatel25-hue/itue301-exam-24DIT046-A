// Restrict access to users whose role is in the allowed list
const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: "Access denied. You do not have permission for this action.",
      });
    }

    return next();
  };
};

module.exports = authorize;
