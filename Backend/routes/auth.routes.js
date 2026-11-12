const express = require("express");

const router = express.Router();

const {register, login } = require("../controllers/auth.controller");
//Reg


router.post("/reg" , register);


//LOGIN


router.post("/login" ,login)


module.exports = router;