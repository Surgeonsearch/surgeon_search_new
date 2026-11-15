const authorizeRoles = (...roles) => {
  const allowedRoles = new Set(roles.map((role) => role.toLowerCase()));

  return (req, res, next) => {
    const userRole = req.authUser?.type?.toLowerCase();
    if (!userRole || !allowedRoles.has(userRole)) {
      return res.status(403).json({ message: "You are not allowed to access this resource." });
    }

    return next();
  };
};

module.exports = authorizeRoles;
