module.exports = (req, res, next) => {
  // auth.middleware must run before this and set req.user
  const role = req.user && req.user.role ? req.user.role : "user";
  if (role !== "admin") {
    return res.status(403).json({ message: "Admin access required" });
  }
  next();
};
