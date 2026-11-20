
const allowedOrigins = [
  "http://localhost:5173",
];

const originMiddleware = (req, res, next) => {

  const origin = req.headers.origin;

  if (!origin) {
    return next();
  }

  if (!allowedOrigins.includes(origin)) {
    return res.status(403).json({
      status: "error",
      message: "Origin not allowed",
    });
  }

  next();
};


module.exports = originMiddleware;