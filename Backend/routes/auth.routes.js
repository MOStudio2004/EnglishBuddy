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
  getMe,
  logOut,
  changePassword,
   verifyEmailOTP,
   getQuestions,
   calculateScore,
   getReport,
} = require("../controllers/auth.controller");
const csrfMiddleware = require("../middleware/csrf.middleware");

//Reg


router.post("/reg", originMiddleware, register);





// google
router.post("/google/login", originMiddleware, googleLogin);
router.post("/google/register", originMiddleware, googleRegister);

//LOGIN


router.post("/login", originMiddleware, login);


//Me

router.get("/me", originMiddleware, authMiddleware, getMe);


//change password


router.post("/changePassword" , originMiddleware , authMiddleware , csrfMiddleware ,changePassword)




//logout 

router.post("/logout" , originMiddleware , authMiddleware , logOut);

// verify email

router.post("/verify-email", originMiddleware, verifyEmailOTP);


// core questions

router.post("/core-questions" , originMiddleware , authMiddleware ,getQuestions );


// calculate core score
router.post("/core-test/submit" , originMiddleware , authMiddleware ,calculateScore );


// get report


router.get("/core-test/report" , originMiddleware , authMiddleware , getReport)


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