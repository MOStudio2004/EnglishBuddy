const { doubleCsrf } = require("csrf-csrf");

const {
  generateCsrfToken,
  doubleCsrfProtection,
  invalidCsrfTokenError,
} = doubleCsrf({
  getSecret: () => process.env.CSRF_SECRET,

  getSessionIdentifier: (req) => req.cookies.token,

  cookieName:
    process.env.NODE_ENV === "production"
      ? "__Host-csrf-token"
      : "csrf-token",

  cookieOptions: {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
  },

  getCsrfTokenFromRequest: (req) =>
    req.headers["x-csrf-token"],
});

module.exports = {
  generateCsrfToken,
  doubleCsrfProtection,
  invalidCsrfTokenError,
};