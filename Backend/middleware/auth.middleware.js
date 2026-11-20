const jwt = require("jsonwebtoken");

const authMiddleware = (req, res, next) => {
  const authHeader = req.headers.authorization;

  // this so backend could handle platforms
  let token;

  if (authHeader && authHeader.startsWith("Bearer ")) {
    token = authHeader.split(" ")[1];
    req.authType = "bearer";
  } else {
    token = req.cookies?.token;
    req.authType = "cookie";
  }
  if (!token) {
    return res.status(401).json({
      status: "error",
      message: "Authentication required",
    });
  }
  let decoded;
  try {
    decoded = jwt.verify(token, process.env.JWT_SECRET);
  } catch (error) {
    return res.status(401).json({
      status: "error",
      message: "Invalid or expired token",
    });
  }

  if (!decoded.userId) {
    return res.status(401).json({
      status: "error",
      message: "Invalid token payload",
    });
  }
  req.user = {
    userId: decoded.userId,
  };

  next();
};

module.exports = authMiddleware;
