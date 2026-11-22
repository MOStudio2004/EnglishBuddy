const authMiddleware = require("../middleware/auth.middleware");
const originMiddleware = require("../middleware/origin.middleware");
const {
  generateCsrfToken,
  doubleCsrfProtection,
} = require("../utils/csrf");

const express = require("express");

const router = express.Router();

const {
  register,
  login,
  googleLogin,
  googleRegister,
  getMe
} = require("../controllers/auth.controller");

//Reg


router.post("/reg", originMiddleware, register);





// google
router.post("/google/login", originMiddleware, googleLogin);
router.post("/google/register", originMiddleware, googleRegister);

//LOGIN


router.post("/login", originMiddleware, login);


//Me

router.get("/me", originMiddleware, authMiddleware, getMe);

router.get("/csrf-token", authMiddleware, (req, res) => {
    if (req.authType !== "cookie") {
        return res.status(400).json({
            status: "error",
            message: "CSRF tokens are only required for cookie-based sessions",
        });
    }

    const csrfToken = generateCsrfToken(req, res);

    res.status(200).json({
        status: "success",
        csrfToken,
    });
});





module.exports = router;