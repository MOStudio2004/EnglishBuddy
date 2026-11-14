const pool = require("../config/db");
const bcrypt = require("bcrypt");

const { OAuth2Client } = require("google-auth-library");

//cREATE GOOGLE CLIENT

const googleClient = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

const register = async (req, res) => {
  // get data from frontend
  const { fullName, email, password } = req.body || {};

  // input validation
  if (
    typeof password !== "string" ||
    typeof fullName !== "string" ||
    typeof email !== "string"
  ) {
    return res.status(400).json({
      status: "error",
      message: "all fields must be string",
    });
  }

  if (!fullName.trim() || !email.trim() || !password) {
    return res.status(400).json({
      status: "error",
      message: "All fields are required",
    });
  }

  const cleanName = fullName?.trim();
  const cleanEmail = email?.trim();

  if (cleanName.length < 3 || cleanName.length > 100) {
    return res.status(400).json({
      status: "error",
      message: "Name must be over 3 letters",
    });
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (!emailRegex.test(cleanEmail)) {
    return res.status(400).json({
      status: "error",
      message: "Please enter a valid email",
    });
  }

  if (password.length < 8) {
    return res.status(400).json({
      status: "error",
      message: "password must be at least 8 letters",
    });
  }

  // database validation
  const result = await pool.query("SELECT id FROM users WHERE email = $1", [
    cleanEmail,
  ]);

  if (result.rows.length > 0) {
    return res.status(409).json({
      status: "error",
      message: "this email already exist",
    });
  }

  const passwordHash = await bcrypt.hash(password, 12);

  try {
    const newUser = await pool.query(
      `INSERT INTO users (full_name , email , password_hash) VALUES ($1, $2 , $3) RETURNING id, full_name,email,created_at`,
      [cleanName, cleanEmail, passwordHash],
    );

    res.status(201).json({
      status: "success",
      message: "Account Created Succesfully",
      user: newUser.rows[0],
    });
  } catch (error) {
    if (error.code === "23505") {
      return res.status(409).json({
        status: "error",
        message: "this email is already registered",
      });
    }
    throw error;
  }

  // succes state
};

const googleAuth = async (req, res) => {
  // get id from react
  const { idToken } = req.body || {};

  // check if it's empty
  if ( typeof idToken !== "string" || !idToken.trim()) {
    return res.status(400).json({
      status: "error",
      message: "Google id token is required",
    });
  }

  let ticket;

  try {
    ticket = await googleClient.verifyIdToken({
      idToken: idToken,
      audience: process.env.GOOGLE_CLIENT_ID,
    });
  } catch (error) {
    return res.status(401).json({
      status: "error",
      message: "Invalid Google Id Token",
    });
  }
  const payload = ticket.getPayload();

  if (!payload || !payload.sub || !payload.email) {
    return res.status(401).json({
      status: "error",
      message: "Invalid Google account information",
    });
  }

  if (payload.email_verified !== true) {
    return res.status(401).json({
      status: "error",
      message: " Google account must be verified",
    });
  }

  const existingGoogleUser = await pool.query(
    "SELECT id, full_name, email FROM users WHERE google_sub = $1",
    [payload.sub],
  );

  if (existingGoogleUser.rows.length > 0) {
    return res.status(200).json({
      status: "success",
      message: "Google account already exists",
      user: existingGoogleUser.rows[0],
    });
  }

  const fullName = (payload.name?.trim() || payload.email.split("@")[0]).trim().slice(0,100);

  const email = payload.email.trim().toLowerCase();

  const existingEmailUser = await pool.query(
    "SELECT id FROM users WHERE email = $1",
    [email],
  );

  if (existingEmailUser.rows.length > 0) {
    return res.status(409).json({
      status: "error",
      message:
        "An account with this email already exists. Please sign in using your email and password.",
    });
  }
try{
  const newUser = await pool.query(
    `INSERT INTO users (full_name , email, password_hash , email_verified, google_sub) VALUES ($1,$2,NULL,TRUE,$3) RETURNING id, full_name, email, email_verified , created_at`,
    [fullName, email, payload.sub],
  );
  return res.status(201).json({
    status:"success",
    message:"Google account created successfully",user:newUser.rows[0]
  });
}catch(error){
if (error.code === "23505"){
      return res.status(409).json({
      status: "error",
      message:
        "An account with this email already exists.",
    });
}
throw error;
}

};
const login = (req, res) => {
  res.send("login controller is working");
};

module.exports = {
  register,
  login,
  googleAuth,
};
