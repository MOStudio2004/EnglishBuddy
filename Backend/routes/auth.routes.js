const express = require("express");

const router = express.Router();

const {register, login , googleAuth } = require("../controllers/auth.controller");

//Reg


router.post("/reg" , register);

// google

router.post("/google" , googleAuth);

//LOGIN


router.post("/login" ,login)




module.exports = router;