const { verifyToken } = require("../controllers/authController");

function requireAuth(req, res, next) {
  const authHeader = req.headers.authorization || "";
  const token = authHeader.startsWith("Bearer ")
    ? authHeader.slice(7).trim()
    : "";

  const payload = verifyToken(token);

  if (!payload) {
    return res.status(401).json({
      success: false,
      message: "Unauthorized. Please log in to the Security Dashboard.",
    });
  }

  req.user = {
    username: payload.username,
    name: payload.name,
    role: payload.role,
  };

  next();
}

module.exports = { requireAuth };
