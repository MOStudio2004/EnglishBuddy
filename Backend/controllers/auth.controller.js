const pool = require("../config/db");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const { OAuth2Client } = require("google-auth-library");
const { createOTP, verifyRegistrationOTP } = require("../Services/otp.service");
//cREATE GOOGLE CLIENT

const googleClient = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

const register = async (req, res) => {
  // get data from frontend
  const { fullName, email, password, acceptedTerms } = req.body || {};

  // check terms
  if (acceptedTerms !== true) {
    return res.status(400).json({
      status: "error",
      message: "Please accept Terms of Service and Privacy Policy",
    });
  }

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
  const cleanEmail = email.trim().toLowerCase();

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
  try {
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

    const newUser = await pool.query(
      `INSERT INTO users (full_name , email , password_hash) VALUES ($1, $2 , $3) RETURNING id, full_name,email,created_at`,
      [cleanName, cleanEmail, passwordHash],
    );

    await createOTP(newUser.rows[0].id, newUser.rows[0].email);

    return res.status(201).json({
      status: "success",
      message: "Account created. Please verify your email.",
      requiresVerification: true,
      user: {
        id: newUser.rows[0].id,
        email: newUser.rows[0].email,
      },
    });
  } catch (error) {
    if (error.code === "23505") {
      return res.status(409).json({
        status: "error",
        message: "this email is already registered",
      });
    }

    console.error("Registration error:", error.message);

    return res.status(500).json({
      status: "error",
      message: "Internal server error",
    });
  }
};

const verifyEmailOTP = async (req, res) => {
  const { userId, otp } = req.body || {};

  //validate input

  if (typeof userId !== "string" || typeof otp !== "string") {
    return res.status(400).json({
      status: "error",
      message: "User ID and OTP are required",
    });
  }

  if (!/^\d{6}$/.test(otp)) {
    return res.status(400).json({
      status: "error",
      message: "OTP must be 6 digits",
    });
  }

  try {
    // validate otp
    await verifyRegistrationOTP(userId, otp);

    // get user
    const result = await pool.query(
      `
      SELECT id, full_name , email
      FROM users
      WHERE id = $1 AND email_verified = true
      `,
      [userId],
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        status: "error",
        message: "User not found",
      });
    }

    const user = result.rows[0];

    //jwt

    const token = jwt.sign({ userId: user.id }, process.env.JWT_SECRET, {
      expiresIn: "7d",
    });

    //store jwt in cookie

    res.cookie("token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    return res.status(200).json({
      status: "success",
      message: "Email verified successfully",
      user: {
        id: user.id,
        fullName: user.full_name,
        email: user.email,
      },
    });
  } catch (error) {
    console.error("Email verification error:", error.message);

    const errors = [
      "No active OTP found",
      "OTP has expired",
      "Maximum OTP attempts exceeded",
      "Invalid OTP",
    ];

    if (errors.includes(error.message)) {
      return res.status(400).json({
        status: "error",
        message: error.message,
      });
    }

    return res.status(500).json({
      status: "error",
      message: "Internal server error",
    });
  }
};

const verifyGoogleToken = async (idToken) => {
  if (typeof idToken !== "string" || !idToken.trim()) {
    return null;
  }

  try {
    const ticket = await googleClient.verifyIdToken({
      idToken,
      audience: process.env.GOOGLE_CLIENT_ID,
    });

    const payload = ticket.getPayload();

    if (
      !payload ||
      !payload.sub ||
      !payload.email ||
      payload.email_verified !== true
    ) {
      return null;
    }

    return payload;
  } catch (error) {
    return null;
  }
};

const googleLogin = async (req, res) => {
  const { idToken } = req.body || {};

  const payload = await verifyGoogleToken(idToken);

  if (!payload) {
    return res.status(401).json({
      status: "error",
      message: "Invalid Google account information",
    });
  }

  try {
    const result = await pool.query(
      "SELECT id, full_name, email FROM users WHERE google_sub = $1",
      [payload.sub],
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        status: "error",
        message: "Google account not found. Please register first.",
      });
    }

    const user = result.rows[0];

    const token = jwt.sign({ userId: user.id }, process.env.JWT_SECRET, {
      expiresIn: "7d",
    });

    res.cookie("token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    return res.status(200).json({
      status: "success",
      message: "Google login successful",
      user,
    });
  } catch (error) {
    console.error("Google login error:", error.message);

    return res.status(500).json({
      status: "error",
      message: "Internal server error",
    });
  }
};

const googleRegister = async (req, res) => {
  const { idToken, acceptedTerms } = req.body || {};

  if (acceptedTerms !== true) {
    return res.status(400).json({
      status: "error",
      message: "Please accept Terms of Service and Privacy Policy",
    });
  }

  const payload = await verifyGoogleToken(idToken);

  if (!payload) {
    return res.status(401).json({
      status: "error",
      message: "Invalid Google account information",
    });
  }

  try {
    const email = payload.email.trim().toLowerCase();

    const existingUser = await pool.query(
      "SELECT id FROM users WHERE email = $1 OR google_sub = $2",
      [email, payload.sub],
    );

    if (existingUser.rows.length > 0) {
      return res.status(409).json({
        status: "error",
        message: "An account with this email already exists. Please sign in.",
      });
    }

    const fullName = (payload.name?.trim() || email.split("@")[0]).slice(
      0,
      100,
    );

    const newUser = await pool.query(
      `INSERT INTO users
      (full_name, email, password_hash, email_verified, google_sub, terms_accepted_at, terms_version)
      VALUES ($1, $2, NULL, TRUE, $3, NULL, NULL)
      RETURNING id, full_name, email, email_verified, created_at`,
      [fullName, email, payload.sub],
    );

    const token = jwt.sign(
      { userId: newUser.rows[0].id },
      process.env.JWT_SECRET,
      { expiresIn: "7d" },
    );

    res.cookie("token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    return res.status(201).json({
      status: "success",
      message: "Google account created successfully",
      user: newUser.rows[0],
    });
  } catch (error) {
    console.error("Google registration error:", error);

    if (error.code === "23505") {
      return res.status(409).json({
        status: "error",
        message: "An account with this email already exists.",
      });
    }

    return res.status(500).json({
      status: "error",
      message: "Internal server error",
    });
  }
};

// Login

const login = async (req, res) => {
  const { email, password } = req.body || {};

  try {
    // input validation
    if (typeof password !== "string" || typeof email !== "string") {
      return res.status(400).json({
        status: "error",
        message: "all fields must be string",
      });
    }

    if (!email.trim() || !password) {
      return res.status(400).json({
        status: "error",
        message: "All fields are required",
      });
    }
    const cleanEmail = email.trim().toLowerCase();

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(cleanEmail)) {
      return res.status(400).json({
        status: "error",
        message: "Please enter a valid email",
      });
    }

    // database validation
    const result = await pool.query(
      `SELECT id, full_name, password_hash, email_verified
   FROM users
   WHERE email = $1`,
      [cleanEmail],
    );

    // check if the user exist
    if (result.rows.length === 0) {
      return res.status(401).json({
        status: "error",
        message: "Invalid email or password",
      });
    }

    // check if a google btn user trying to sign in form so tha password will be null
    if (!result.rows[0].password_hash) {
      return res.status(401).json({
        status: "error",
        message: "Please Sign in using Google",
      });
    }

    //check if password is right
    const isPasswordValid = await bcrypt.compare(
      password,
      result.rows[0].password_hash,
    );

    if (!isPasswordValid) {
      return res.status(401).json({
        status: "error",
        message: "Invalid email or password",
      });
    }

    // check if account is verified

    if (!result.rows[0].email_verified) {
      return res.status(403).json({
        status: "error",
        message: "Please verify your email before logging in",
        requiresVerification: true,
        userId: result.rows[0].id,
      });
    }

    // create jwt
    const token = jwt.sign(
      { userId: result.rows[0].id },
      process.env.JWT_SECRET,
      { expiresIn: "7d" },
    );

    // store jwt in token

    res.cookie("token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    return res.status(200).json({
      status: "success",
      message: "Login successful",
      user: {
        id: result.rows[0].id,
        fullName: result.rows[0].full_name,
        email: cleanEmail,
      },
    });
  } catch (error) {
    console.error("Login error:", error.message);
    return res.status(500).json({
      status: "error",
      message: "Internal server error",
    });
  }
};

const getMe = async (req, res) => {
  try {
    const userId = req.user.userId;

    const result = await pool.query(
      `SELECT
        full_name,
        email,
        google_sub IS NOT NULL AS is_google_account,
        password_hash IS NOT NULL AS has_password
       FROM users
       WHERE id = $1`,
      [userId],
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        status: "error",
        message: "User not found",
      });
    }

    return res.status(200).json({
      status: "success",
      user: result.rows[0],
    });
  } catch (error) {
    console.error("Get current user error:", error.message);

    return res.status(500).json({
      status: "error",
      message: "Internal server error",
    });
  }
};

const logOut = async (req, res) => {
  res.clearCookie("token", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
  });

  return res.status(200).json({
    status: "success",
    message: "Logout successful",
  });
};

const changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword, confirmPassword } = req.body || {};

    if (!currentPassword || !newPassword || !confirmPassword) {
      return res.status(400).json({
        status: "error",
        message: "All fields are required",
      });
    }

    if (newPassword !== confirmPassword) {
      return res.status(400).json({
        status: "error",
        message: "New password and confirmation do not match",
      });
    }

    const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/;

    if (!passwordRegex.test(newPassword)) {
      return res.status(400).json({
        status: "error",
        message: "Password does not meet security requirements",
      });
    }

    const userId = req.user.userId;

    const result = await pool.query(
      `SELECT password_hash
       FROM users
       WHERE id = $1`,
      [userId],
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        status: "error",
        message: "User not found",
      });
    }

    const user = result.rows[0];

    if (!user.password_hash) {
      return res.status(400).json({
        status: "error",
        message: "This account does not have a password",
      });
    }

    const isCurrentPasswordValid = await bcrypt.compare(
      currentPassword,
      user.password_hash,
    );

    if (!isCurrentPasswordValid) {
      return res.status(401).json({
        status: "error",
        message: "Current password is incorrect",
      });
    }

    const newPasswordHash = await bcrypt.hash(newPassword, 12);

    await pool.query(
      `UPDATE users
       SET password_hash = $1
       WHERE id = $2`,
      [newPasswordHash, userId],
    );

    return res.status(200).json({
      status: "success",
      message: "Password changed successfully",
    });
  } catch (error) {
    console.error("Change password error:", error.message);

    return res.status(500).json({
      status: "error",
      message: "Internal server error",
    });
  }
};

const getQuestions = async (req, res) => {
  try {
    const a1EasyQ = await pool.query(`
  SELECT
    id,
    question_text,
    option_a,
    option_b,
    option_c,
    option_d,
    cefr_level,
    difficulty
  FROM grammar_questions
  WHERE
    cefr_level = 'A1'
    AND difficulty = 'Easy'
    AND is_active = true
  ORDER BY RANDOM()
  LIMIT 2
`);

    const a1MediumQ = await pool.query(`
  SELECT
    id,
    question_text,
    option_a,
    option_b,
    option_c,
    option_d,
    cefr_level,
    difficulty
  FROM grammar_questions
  WHERE
    cefr_level = 'A1'
    AND difficulty = 'Medium'
    AND is_active = true
  ORDER BY RANDOM()
  LIMIT 1
`);

    const a1HardQ = await pool.query(`
  SELECT
    id,
    question_text,
    option_a,
    option_b,
    option_c,
    option_d,
    cefr_level,
    difficulty
  FROM grammar_questions
  WHERE
    cefr_level = 'A1'
    AND difficulty = 'Hard'
    AND is_active = true
  ORDER BY RANDOM()
  LIMIT 1
`);

    const a2EasyQ = await pool.query(`
  SELECT
    id,
    question_text,
    option_a,
    option_b,
    option_c,
    option_d,
    cefr_level,
    difficulty
  FROM grammar_questions
  WHERE
    cefr_level = 'A2'
    AND difficulty = 'Easy'
    AND is_active = true
  ORDER BY RANDOM()
  LIMIT 2
`);

    const a2MediumQ = await pool.query(`
  SELECT
    id,
    question_text,
    option_a,
    option_b,
    option_c,
    option_d,
    cefr_level,
    difficulty
  FROM grammar_questions
  WHERE
    cefr_level = 'A2'
    AND difficulty = 'Medium'
    AND is_active = true
  ORDER BY RANDOM()
  LIMIT 2
`);

    const b1EasyQ = await pool.query(`
  SELECT id, question_text, option_a, option_b, option_c, option_d, cefr_level, difficulty
  FROM grammar_questions
  WHERE cefr_level = 'B1'
    AND difficulty = 'Easy'
    AND is_active = true
  ORDER BY RANDOM()
  LIMIT 1
`);

    const b1MediumQ = await pool.query(`
  SELECT id, question_text, option_a, option_b, option_c, option_d, cefr_level, difficulty
  FROM grammar_questions
  WHERE cefr_level = 'B1'
    AND difficulty = 'Medium'
    AND is_active = true
  ORDER BY RANDOM()
  LIMIT 1
`);

    const b1HardQ = await pool.query(`
  SELECT id, question_text, option_a, option_b, option_c, option_d, cefr_level, difficulty
  FROM grammar_questions
  WHERE cefr_level = 'B1'
    AND difficulty = 'Hard'
    AND is_active = true
  ORDER BY RANDOM()
  LIMIT 1
`);

    const b2EasyQ = await pool.query(`
  SELECT id, question_text, option_a, option_b, option_c, option_d, cefr_level, difficulty
  FROM grammar_questions
  WHERE cefr_level = 'B2'
    AND difficulty = 'Easy'
    AND is_active = true
  ORDER BY RANDOM()
  LIMIT 1
`);

    const b2MediumQ = await pool.query(`
  SELECT id, question_text, option_a, option_b, option_c, option_d, cefr_level, difficulty
  FROM grammar_questions
  WHERE cefr_level = 'B2'
    AND difficulty = 'Medium'
    AND is_active = true
  ORDER BY RANDOM()
  LIMIT 1
`);

    const b2HardQ = await pool.query(`
  SELECT id, question_text, option_a, option_b, option_c, option_d, cefr_level, difficulty
  FROM grammar_questions
  WHERE cefr_level = 'B2'
    AND difficulty = 'Hard'
    AND is_active = true
  ORDER BY RANDOM()
  LIMIT 1
`);

    const c1EasyQ = await pool.query(`
  SELECT id, question_text, option_a, option_b, option_c, option_d, cefr_level, difficulty
  FROM grammar_questions
  WHERE cefr_level = 'C1'
    AND difficulty = 'Easy'
    AND is_active = true
  ORDER BY RANDOM()
  LIMIT 1
`);

    const c1MediumQ = await pool.query(`
  SELECT id, question_text, option_a, option_b, option_c, option_d, cefr_level, difficulty
  FROM grammar_questions
  WHERE cefr_level = 'C1'
    AND difficulty = 'Medium'
    AND is_active = true
  ORDER BY RANDOM()
  LIMIT 1
`);

    const c1HardQ = await pool.query(`
  SELECT id, question_text, option_a, option_b, option_c, option_d, cefr_level, difficulty
  FROM grammar_questions
  WHERE cefr_level = 'C1'
    AND difficulty = 'Hard'
    AND is_active = true
  ORDER BY RANDOM()
  LIMIT 1
`);

    const c2MediumQ = await pool.query(`
  SELECT id, question_text, option_a, option_b, option_c, option_d, cefr_level, difficulty
  FROM grammar_questions
  WHERE cefr_level = 'C2'
    AND difficulty = 'Medium'
    AND is_active = true
  ORDER BY RANDOM()
  LIMIT 2
`);

    const c2HardQ = await pool.query(`
  SELECT id, question_text, option_a, option_b, option_c, option_d, cefr_level, difficulty
  FROM grammar_questions
  WHERE cefr_level = 'C2'
    AND difficulty = 'Hard'
    AND is_active = true
  ORDER BY RANDOM()
  LIMIT 1
`);

    if (
      a1EasyQ.rows.length !== 2 ||
      a1MediumQ.rows.length !== 1 ||
      a1HardQ.rows.length !== 1 ||
      a2EasyQ.rows.length !== 2 ||
      a2MediumQ.rows.length !== 2 ||
      b1EasyQ.rows.length !== 1 ||
      b1MediumQ.rows.length !== 1 ||
      b1HardQ.rows.length !== 1 ||
      b2EasyQ.rows.length !== 1 ||
      b2MediumQ.rows.length !== 1 ||
      b2HardQ.rows.length !== 1 ||
      c1EasyQ.rows.length !== 1 ||
      c1MediumQ.rows.length !== 1 ||
      c1HardQ.rows.length !== 1 ||
      c2MediumQ.rows.length !== 2 ||
      c2HardQ.rows.length !== 1
    ) {
      return res.status(500).json({
        status: "error",
        message: "hi i'm grr check me",
      });
    }

    const grammarQ = [
      ...a1EasyQ.rows,
      ...a1MediumQ.rows,
      ...a1HardQ.rows,
      ...a2EasyQ.rows,
      ...a2MediumQ.rows,
      ...b1EasyQ.rows,
      ...b1MediumQ.rows,
      ...b1HardQ.rows,
      ...b2EasyQ.rows,
      ...b2MediumQ.rows,
      ...b2HardQ.rows,
      ...c1EasyQ.rows,
      ...c1MediumQ.rows,
      ...c1HardQ.rows,
      ...c2MediumQ.rows,
      ...c2HardQ.rows,
    ];
    if (grammarQ.length !== 20) {
      return res.status(500).json({
        status: "error",
        message: "hi i'm grr final check me",
      });
    }
    grammarQ.sort(() => Math.random() - 0.5);

    const vocA1EasyQ = await pool.query(`
  SELECT
    id,
    question_text,
    option_a,
    option_b,
    option_c,
    option_d,
    cefr_level,
    difficulty
  FROM vocabulary_questions
  WHERE
    cefr_level = 'A1'
    AND difficulty = 'Easy'
    AND is_active = true
  ORDER BY RANDOM()
  LIMIT 2
`);

    const vocA1MediumQ = await pool.query(`
  SELECT
    id,
    question_text,
    option_a,
    option_b,
    option_c,
    option_d,
    cefr_level,
    difficulty
  FROM vocabulary_questions
  WHERE
    cefr_level = 'A1'
    AND difficulty = 'Medium'
    AND is_active = true
  ORDER BY RANDOM()
  LIMIT 1
`);

    const vocA1HardQ = await pool.query(`
  SELECT
    id,
    question_text,
    option_a,
    option_b,
    option_c,
    option_d,
    cefr_level,
    difficulty
  FROM vocabulary_questions
  WHERE
    cefr_level = 'A1'
    AND difficulty = 'Hard'
    AND is_active = true
  ORDER BY RANDOM()
  LIMIT 1
`);

    const vocA2EasyQ = await pool.query(`
  SELECT
    id,
    question_text,
    option_a,
    option_b,
    option_c,
    option_d,
    cefr_level,
    difficulty
  FROM vocabulary_questions
  WHERE
    cefr_level = 'A2'
    AND difficulty = 'Easy'
    AND is_active = true
  ORDER BY RANDOM()
  LIMIT 2
`);

    const vocA2MediumQ = await pool.query(`
  SELECT
    id,
    question_text,
    option_a,
    option_b,
    option_c,
    option_d,
    cefr_level,
    difficulty
  FROM vocabulary_questions
  WHERE
    cefr_level = 'A2'
    AND difficulty = 'Medium'
    AND is_active = true
  ORDER BY RANDOM()
  LIMIT 1
`);

    const vocA2HardQ = await pool.query(`
  SELECT
    id,
    question_text,
    option_a,
    option_b,
    option_c,
    option_d,
    cefr_level,
    difficulty
  FROM vocabulary_questions
  WHERE
    cefr_level = 'A2'
    AND difficulty = 'Hard'
    AND is_active = true
  ORDER BY RANDOM()
  LIMIT 1
`);

    const vocB1EasyQ = await pool.query(`
  SELECT id, question_text, option_a, option_b, option_c, option_d, cefr_level, difficulty
  FROM vocabulary_questions
  WHERE cefr_level = 'B1'
    AND difficulty = 'Easy'
    AND is_active = true
  ORDER BY RANDOM()
  LIMIT 1
`);

    const vocB1MediumQ = await pool.query(`
  SELECT id, question_text, option_a, option_b, option_c, option_d, cefr_level, difficulty
  FROM vocabulary_questions
  WHERE cefr_level = 'B1'
    AND difficulty = 'Medium'
    AND is_active = true
  ORDER BY RANDOM()
  LIMIT 2
`);

    const vocB2EasyQ = await pool.query(`
  SELECT id, question_text, option_a, option_b, option_c, option_d, cefr_level, difficulty
  FROM vocabulary_questions
  WHERE cefr_level = 'B2'
    AND difficulty = 'Easy'
    AND is_active = true
  ORDER BY RANDOM()
  LIMIT 1
`);

    const vocB2MediumQ = await pool.query(`
  SELECT id, question_text, option_a, option_b, option_c, option_d, cefr_level, difficulty
  FROM vocabulary_questions
  WHERE cefr_level = 'B2'
    AND difficulty = 'Medium'
    AND is_active = true
  ORDER BY RANDOM()
  LIMIT 1
`);

    const vocB2HardQ = await pool.query(`
  SELECT id, question_text, option_a, option_b, option_c, option_d, cefr_level, difficulty
  FROM vocabulary_questions
  WHERE cefr_level = 'B2'
    AND difficulty = 'Hard'
    AND is_active = true
  ORDER BY RANDOM()
  LIMIT 1
`);

    const vocC1EasyQ = await pool.query(`
  SELECT id, question_text, option_a, option_b, option_c, option_d, cefr_level, difficulty
  FROM vocabulary_questions
  WHERE cefr_level = 'C1'
    AND difficulty = 'Easy'
    AND is_active = true
  ORDER BY RANDOM()
  LIMIT 1
`);

    const vocC1MediumQ = await pool.query(`
  SELECT id, question_text, option_a, option_b, option_c, option_d, cefr_level, difficulty
  FROM vocabulary_questions
  WHERE cefr_level = 'C1'
    AND difficulty = 'Medium'
    AND is_active = true
  ORDER BY RANDOM()
  LIMIT 1
`);

    const vocC1HardQ = await pool.query(`
  SELECT id, question_text, option_a, option_b, option_c, option_d, cefr_level, difficulty
  FROM vocabulary_questions
  WHERE cefr_level = 'C1'
    AND difficulty = 'Hard'
    AND is_active = true
  ORDER BY RANDOM()
  LIMIT 1
`);

    const vocC2MediumQ = await pool.query(`
  SELECT id, question_text, option_a, option_b, option_c, option_d, cefr_level, difficulty
  FROM vocabulary_questions
  WHERE cefr_level = 'C2'
    AND difficulty = 'Medium'
    AND is_active = true
  ORDER BY RANDOM()
  LIMIT 2
`);

    const vocC2HardQ = await pool.query(`
  SELECT id, question_text, option_a, option_b, option_c, option_d, cefr_level, difficulty
  FROM vocabulary_questions
  WHERE cefr_level = 'C2'
    AND difficulty = 'Hard'
    AND is_active = true
  ORDER BY RANDOM()
  LIMIT 1
`);

    if (
      vocA1EasyQ.rows.length !== 2 ||
      vocA1MediumQ.rows.length !== 1 ||
      vocA1HardQ.rows.length !== 1 ||
      vocA2EasyQ.rows.length !== 2 ||
      vocA2MediumQ.rows.length !== 1 ||
      vocA2HardQ.rows.length !== 1 ||
      vocB1EasyQ.rows.length !== 1 ||
      vocB1MediumQ.rows.length !== 2 ||
      vocB2EasyQ.rows.length !== 1 ||
      vocB2MediumQ.rows.length !== 1 ||
      vocB2HardQ.rows.length !== 1 ||
      vocC1EasyQ.rows.length !== 1 ||
      vocC1MediumQ.rows.length !== 1 ||
      vocC1HardQ.rows.length !== 1 ||
      vocC2MediumQ.rows.length !== 2 ||
      vocC2HardQ.rows.length !== 1
    ) {
      return res.status(500).json({
        status: "error",
        message: "hi i'm voc  check me",
      });
    }

    const vocabQ = [
      ...vocA1EasyQ.rows,
      ...vocA1MediumQ.rows,
      ...vocA1HardQ.rows,

      ...vocA2EasyQ.rows,
      ...vocA2MediumQ.rows,
      ...vocA2HardQ.rows,

      ...vocB1EasyQ.rows,
      ...vocB1MediumQ.rows,

      ...vocB2EasyQ.rows,
      ...vocB2MediumQ.rows,
      ...vocB2HardQ.rows,

      ...vocC1EasyQ.rows,
      ...vocC1MediumQ.rows,
      ...vocC1HardQ.rows,

      ...vocC2MediumQ.rows,
      ...vocC2HardQ.rows,
    ];

    if (vocabQ.length !== 20) {
      return res.status(500).json({
        status: "error",
        message: "hi i'm voc final check me",
      });
    }

    vocabQ.sort(() => Math.random() - 0.5);

    const readA1EasyQ = await pool.query(`
  SELECT
    id,
    passage_text,
    question_text,
    option_a,
    option_b,
    option_c,
    option_d,
    cefr_level,
    difficulty
  FROM reading_questions
  WHERE
    cefr_level = 'A1'
    AND difficulty = 'Easy'
    AND is_active = true
  ORDER BY RANDOM()
  LIMIT 1
`);

    const readA1MediumQ = await pool.query(`
  SELECT
    id,
    passage_text,
    question_text,
    option_a,
    option_b,
    option_c,
    option_d,
    cefr_level,
    difficulty
  FROM reading_questions
  WHERE
    cefr_level = 'A1'
    AND difficulty = 'Medium'
    AND is_active = true
  ORDER BY RANDOM()
  LIMIT 1
`);

    const readA2EasyQ = await pool.query(`
  SELECT
    id,
    passage_text,
    question_text,
    option_a,
    option_b,
    option_c,
    option_d,
    cefr_level,
    difficulty
  FROM reading_questions
  WHERE
    cefr_level = 'A2'
    AND difficulty = 'Easy'
    AND is_active = true
  ORDER BY RANDOM()
  LIMIT 1
`);

    const readA2MediumQ = await pool.query(`
  SELECT
    id,
    passage_text,
    question_text,
    option_a,
    option_b,
    option_c,
    option_d,
    cefr_level,
    difficulty
  FROM reading_questions
  WHERE
    cefr_level = 'A2'
    AND difficulty = 'Medium'
    AND is_active = true
  ORDER BY RANDOM()
  LIMIT 1
`);

    const readB1EasyQ = await pool.query(`
  SELECT
    id,
    passage_text,
    question_text,
    option_a,
    option_b,
    option_c,
    option_d,
    cefr_level,
    difficulty
  FROM reading_questions
  WHERE
    cefr_level = 'B1'
    AND difficulty = 'Easy'
    AND is_active = true
  ORDER BY RANDOM()
  LIMIT 1
`);

    const readB1MediumQ = await pool.query(`
  SELECT
    id,
    passage_text,
    question_text,
    option_a,
    option_b,
    option_c,
    option_d,
    cefr_level,
    difficulty
  FROM reading_questions
  WHERE
    cefr_level = 'B1'
    AND difficulty = 'Medium'
    AND is_active = true
  ORDER BY RANDOM()
  LIMIT 1
`);

    const readB2MediumQ = await pool.query(`
  SELECT
    id,
    passage_text,
    question_text,
    option_a,
    option_b,
    option_c,
    option_d,
    cefr_level,
    difficulty
  FROM reading_questions
  WHERE
    cefr_level = 'B2'
    AND difficulty = 'Medium'
    AND is_active = true
  ORDER BY RANDOM()
  LIMIT 1
`);

    const readB2HardQ = await pool.query(`
  SELECT
    id,
    passage_text,
    question_text,
    option_a,
    option_b,
    option_c,
    option_d,
    cefr_level,
    difficulty
  FROM reading_questions
  WHERE
    cefr_level = 'B2'
    AND difficulty = 'Hard'
    AND is_active = true
  ORDER BY RANDOM()
  LIMIT 1
`);

    const readC1MediumQ = await pool.query(`
  SELECT
    id,
    passage_text,
    question_text,
    option_a,
    option_b,
    option_c,
    option_d,
    cefr_level,
    difficulty
  FROM reading_questions
  WHERE
    cefr_level = 'C1'
    AND difficulty = 'Medium'
    AND is_active = true
  ORDER BY RANDOM()
  LIMIT 1
`);

    const readC2HardQ = await pool.query(`
  SELECT
    id,
    passage_text,
    question_text,
    option_a,
    option_b,
    option_c,
    option_d,
    cefr_level,
    difficulty
  FROM reading_questions
  WHERE
    cefr_level = 'C2'
    AND difficulty = 'Hard'
    AND is_active = true
  ORDER BY RANDOM()
  LIMIT 1
`);

    if (
      readA1EasyQ.rows.length !== 1 ||
      readA1MediumQ.rows.length !== 1 ||
      readA2EasyQ.rows.length !== 1 ||
      readA2MediumQ.rows.length !== 1 ||
      readB1EasyQ.rows.length !== 1 ||
      readB1MediumQ.rows.length !== 1 ||
      readB2MediumQ.rows.length !== 1 ||
      readB2HardQ.rows.length !== 1 ||
      readC1MediumQ.rows.length !== 1 ||
      readC2HardQ.rows.length !== 1
    ) {
      return res.status(500).json({
        status: "error",
        message: "hi i'm reading  check me",
      });
    }

    const readingQ = [
      ...readA1EasyQ.rows,
      ...readA1MediumQ.rows,

      ...readA2EasyQ.rows,
      ...readA2MediumQ.rows,

      ...readB1EasyQ.rows,
      ...readB1MediumQ.rows,

      ...readB2MediumQ.rows,
      ...readB2HardQ.rows,

      ...readC1MediumQ.rows,

      ...readC2HardQ.rows,
    ];

    if (readingQ.length !== 10) {
      return res.status(500).json({
        status: "error",
        message: "hi i'm reading final check me",
      });
    }

    readingQ.sort(() => Math.random() - 0.5);

    const listeningA1EasyQ = await pool.query(`
  SELECT
    id,
    audio_url,
    question_text,
    option_a,
    option_b,
    option_c,
    option_d,
    cefr_level,
    difficulty
  FROM listening_questions
  WHERE
    cefr_level = 'A1'
    AND difficulty = 'easy'
    AND is_active = true
  ORDER BY RANDOM()
  LIMIT 1
`);

    const listeningA1MediumQ = await pool.query(`
  SELECT
    id,
    audio_url,
    question_text,
    option_a,
    option_b,
    option_c,
    option_d,
    cefr_level,
    difficulty
  FROM listening_questions
  WHERE
    cefr_level = 'A1'
    AND difficulty = 'medium'
    AND is_active = true
  ORDER BY RANDOM()
  LIMIT 1
`);

    const listeningA2EasyQ = await pool.query(`
  SELECT
    id,
    audio_url,
    question_text,
    option_a,
    option_b,
    option_c,
    option_d,
    cefr_level,
    difficulty
  FROM listening_questions
  WHERE
    cefr_level = 'A2'
    AND difficulty = 'easy'
    AND is_active = true
  ORDER BY RANDOM()
  LIMIT 1
`);

    const listeningA2MediumQ = await pool.query(`
  SELECT
    id,
    audio_url,
    question_text,
    option_a,
    option_b,
    option_c,
    option_d,
    cefr_level,
    difficulty
  FROM listening_questions
  WHERE
    cefr_level = 'A2'
    AND difficulty = 'medium'
    AND is_active = true
  ORDER BY RANDOM()
  LIMIT 1
`);

    const listeningB1EasyQ = await pool.query(`
  SELECT
    id,
    audio_url,
    question_text,
    option_a,
    option_b,
    option_c,
    option_d,
    cefr_level,
    difficulty
  FROM listening_questions
  WHERE
    cefr_level = 'B1'
    AND difficulty = 'easy'
    AND is_active = true
  ORDER BY RANDOM()
  LIMIT 1
`);

    const listeningB1MediumQ = await pool.query(`
  SELECT
    id,
    audio_url,
    question_text,
    option_a,
    option_b,
    option_c,
    option_d,
    cefr_level,
    difficulty
  FROM listening_questions
  WHERE
    cefr_level = 'B1'
    AND difficulty = 'medium'
    AND is_active = true
  ORDER BY RANDOM()
  LIMIT 1
`);

    const listeningB2MediumQ = await pool.query(`
  SELECT
    id,
    audio_url,
    question_text,
    option_a,
    option_b,
    option_c,
    option_d,
    cefr_level,
    difficulty
  FROM listening_questions
  WHERE
    cefr_level = 'B2'
    AND difficulty = 'medium'
    AND is_active = true
  ORDER BY RANDOM()
  LIMIT 1
`);

    const listeningB2HardQ = await pool.query(`
  SELECT
    id,
    audio_url,
    question_text,
    option_a,
    option_b,
    option_c,
    option_d,
    cefr_level,
    difficulty
  FROM listening_questions
  WHERE
    cefr_level = 'B2'
    AND difficulty = 'hard'
    AND is_active = true
  ORDER BY RANDOM()
  LIMIT 1
`);

    const listeningC1MediumQ = await pool.query(`
  SELECT
    id,
    audio_url,
    question_text,
    option_a,
    option_b,
    option_c,
    option_d,
    cefr_level,
    difficulty
  FROM listening_questions
  WHERE
    cefr_level = 'C1'
    AND difficulty = 'medium'
    AND is_active = true
  ORDER BY RANDOM()
  LIMIT 1
`);

    const listeningC2HardQ = await pool.query(`
  SELECT
    id,
    audio_url,
    question_text,
    option_a,
    option_b,
    option_c,
    option_d,
    cefr_level,
    difficulty
  FROM listening_questions
  WHERE
    cefr_level = 'C2'
    AND difficulty = 'hard'
    AND is_active = true
  ORDER BY RANDOM()
  LIMIT 1
`);

    if (
      listeningA1EasyQ.rows.length !== 1 ||
      listeningA1MediumQ.rows.length !== 1 ||
      listeningA2EasyQ.rows.length !== 1 ||
      listeningA2MediumQ.rows.length !== 1 ||
      listeningB1EasyQ.rows.length !== 1 ||
      listeningB1MediumQ.rows.length !== 1 ||
      listeningB2MediumQ.rows.length !== 1 ||
      listeningB2HardQ.rows.length !== 1 ||
      listeningC1MediumQ.rows.length !== 1 ||
      listeningC2HardQ.rows.length !== 1
    ) {
      return res.status(500).json({
        status: "error",
        message: "hi i'm listening check me",
      });
    }

    const listeningQ = [
      ...listeningA1EasyQ.rows,
      ...listeningA1MediumQ.rows,

      ...listeningA2EasyQ.rows,
      ...listeningA2MediumQ.rows,

      ...listeningB1EasyQ.rows,
      ...listeningB1MediumQ.rows,

      ...listeningB2MediumQ.rows,
      ...listeningB2HardQ.rows,

      ...listeningC1MediumQ.rows,

      ...listeningC2HardQ.rows,
    ];

    if (listeningQ.length !== 10) {
      return res.status(500).json({
        status: "error",
        message: "hi i'm listening final check me",
      });
    }

    return res.status(200).json({
      status: "success",
      exam: {
        grammarQ,
        vocabQ,
        readingQ,
        listeningQ,
      },
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      status: "error",
      message: "Internal server error",
    });
  }
};

const calculateScore = async (req, res) => {
  try {
    const userId = req.user.userId;

    const { answers } = req.body;

    const grammarAnswers = answers.grammar;

    //Grammar answers first

    const questionsIds = Object.keys(grammarAnswers);

    const grammarCorrectAnswers = await pool.query(
      `
      SELECT id, correct_answer, cefr_level, difficulty FROM grammar_questions

      WHERE id = ANY($1);
      `,
      [questionsIds],
    );

    const difficultyWeights = {
      Easy: 1,
      Medium: 2,
      Hard: 3,
    };
    let grammarScore = 0;

    const grammarLevelScores = {
      A1: { earned: 0, max: 0 },
      A2: { earned: 0, max: 0 },
      B1: { earned: 0, max: 0 },
      B2: { earned: 0, max: 0 },
      C1: { earned: 0, max: 0 },
      C2: { earned: 0, max: 0 },
    };
    for (const [questionId, userAnswer] of Object.entries(grammarAnswers)) {
      const correctAnswer = grammarCorrectAnswers.rows.find(
        (answer) => answer.id === questionId,
      );

      if (correctAnswer) {
        const level = correctAnswer.cefr_level;
        const weight = difficultyWeights[correctAnswer.difficulty];

        grammarLevelScores[level].max += weight;

        if (userAnswer === correctAnswer.correct_answer) {
          grammarLevelScores[level].earned += weight;
        }
      }

      if (correctAnswer && userAnswer === correctAnswer.correct_answer) {
        grammarScore += difficultyWeights[correctAnswer.difficulty];
      }
    }

    const grammarPercentages = {};

    for (const [level, scores] of Object.entries(grammarLevelScores)) {
      if (scores.max > 0) {
        grammarPercentages[level] = (scores.earned / scores.max) * 100;
      } else {
        grammarPercentages[level] = 0;
      }
    }

    let grammarLevel = "Pre-A1";

    if (grammarPercentages.A1 >= 80) {
      grammarLevel = "A1";
    }

    if (grammarLevel === "A1" && grammarPercentages.A2 >= 80) {
      grammarLevel = "A2";
    }

    if (grammarLevel === "A2" && grammarPercentages.B1 >= 80) {
      grammarLevel = "B1";
    }

    if (grammarLevel === "B1" && grammarPercentages.B2 >= 80) {
      grammarLevel = "B2";
    }

    if (grammarLevel === "B2" && grammarPercentages.C1 >= 80) {
      grammarLevel = "C1";
    }

    if (grammarLevel === "C1" && grammarPercentages.C2 >= 80) {
      grammarLevel = "C2";
    }

    if (grammarLevel === "Pre-A1") {
      grammarScore = Math.min(
        99,
        Math.floor((grammarPercentages.A1 / 80) * 100),
      );
    }

    if (grammarLevel === "A1") {
      grammarScore =
        100 + Math.min(99, Math.floor((grammarPercentages.A2 / 80) * 100));
    }

    if (grammarLevel === "A2") {
      grammarScore =
        200 + Math.min(99, Math.floor((grammarPercentages.B1 / 80) * 100));
    }

    if (grammarLevel === "B1") {
      grammarScore =
        300 + Math.min(99, Math.floor((grammarPercentages.B2 / 80) * 100));
    }

    if (grammarLevel === "B2") {
      grammarScore =
        400 + Math.min(99, Math.floor((grammarPercentages.C1 / 80) * 100));
    }

    if (grammarLevel === "C1") {
      grammarScore =
        500 + Math.min(99, Math.floor((grammarPercentages.C2 / 80) * 100));
    }

    if (grammarLevel === "C2") {
      grammarScore = 600;
    }

    let grammarGrade = "A1";

    if (grammarScore < 100) {
      grammarGrade = "Pre-A1";
    } else if (grammarScore < 200) {
      grammarGrade = "A1+";
    } else if (grammarScore === 200) {
      grammarGrade = "A2";
    } else if (grammarScore < 300) {
      grammarGrade = "A2+";
    } else if (grammarScore === 300) {
      grammarGrade = "B1";
    } else if (grammarScore < 400) {
      grammarGrade = "B1+";
    } else if (grammarScore === 400) {
      grammarGrade = "B2";
    } else if (grammarScore < 500) {
      grammarGrade = "B2+";
    } else if (grammarScore === 500) {
      grammarGrade = "C1";
    } else if (grammarScore < 600) {
      grammarGrade = "C1+";
    } else {
      grammarGrade = "C2";
    }

    // Second Grammar

    const vocabularyAnswers = answers.vocabulary;

    const VocquestionsIds = Object.keys(vocabularyAnswers);

    const vocCorrectAnswers = await pool.query(
      `
      SELECT id, correct_answer, cefr_level, difficulty FROM vocabulary_questions

      WHERE id = ANY($1);
      `,
      [VocquestionsIds],
    );

    let vocScore = 0;

    const vocLevelScores = {
      A1: { earned: 0, max: 0 },
      A2: { earned: 0, max: 0 },
      B1: { earned: 0, max: 0 },
      B2: { earned: 0, max: 0 },
      C1: { earned: 0, max: 0 },
      C2: { earned: 0, max: 0 },
    };

    for (const [vocQuestionId, vocUserAnswer] of Object.entries(
      vocabularyAnswers,
    )) {
      const vocabCorrectAnswers = vocCorrectAnswers.rows.find(
        (answers) => answers.id === vocQuestionId,
      );
      if (vocabCorrectAnswers) {
        const vocLevel = vocabCorrectAnswers.cefr_level;
        const difficultyKey = String(vocabCorrectAnswers.difficulty)
          .trim()
          .toLowerCase();
        const vocabWeight = { easy: 1, medium: 2, hard: 3 }[difficultyKey];

        vocLevelScores[vocLevel].max += vocabWeight;

        if (vocUserAnswer === vocabCorrectAnswers.correct_answer) {
          vocLevelScores[vocLevel].earned += vocabWeight;
        }
      }

      if (
        vocabCorrectAnswers &&
        vocUserAnswer === vocabCorrectAnswers.correct_answer
      ) {
        const difficultyKey = String(vocabCorrectAnswers.difficulty)
          .trim()
          .toLowerCase();
        vocScore += { easy: 1, medium: 2, hard: 3 }[difficultyKey] ?? 0;
      }
    }

    const vocPercentge = {};

    for (const [level, scores] of Object.entries(vocLevelScores)) {
      if (scores.max > 0) {
        vocPercentge[level] = (scores.earned / scores.max) * 100;
      } else {
        vocPercentge[level] = 0;
      }
    }

    let vocLevel = "Pre-A1";

    if (vocPercentge.A1 >= 80) {
      vocLevel = "A1";
    }

    if (vocLevel === "A1" && vocPercentge.A2 >= 80) {
      vocLevel = "A2";
    }

    if (vocLevel === "A2" && vocPercentge.B1 >= 80) {
      vocLevel = "B1";
    }

    if (vocLevel === "B1" && vocPercentge.B2 >= 80) {
      vocLevel = "B2";
    }

    if (vocLevel === "B2" && vocPercentge.C1 >= 80) {
      vocLevel = "C1";
    }

    if (vocLevel === "C1" && vocPercentge.C2 >= 80) {
      vocLevel = "C2";
    }
    console.log("Vocabulary estimated level:", vocLevel);

    if (vocLevel === "Pre-A1") {
      vocScore = Math.min(99, Math.floor((vocPercentge.A1 / 80) * 100));
    }

    if (vocLevel === "A1") {
      vocScore = 100 + Math.min(99, Math.floor((vocPercentge.A2 / 80) * 100));
    }

    if (vocLevel === "A2") {
      vocScore = 200 + Math.min(99, Math.floor((vocPercentge.B1 / 80) * 100));
    }

    if (vocLevel === "B1") {
      vocScore = 300 + Math.min(99, Math.floor((vocPercentge.B2 / 80) * 100));
    }

    if (vocLevel === "B2") {
      vocScore = 400 + Math.min(99, Math.floor((vocPercentge.C1 / 80) * 100));
    }

    if (vocLevel === "C1") {
      vocScore = 500 + Math.min(99, Math.floor((vocPercentge.C2 / 80) * 100));
    }

    if (vocLevel === "C2") {
      vocScore = 600;
    }

    let vocGrade = "A1";

    if (vocScore < 100) {
      vocGrade = "Pre-A1";
    } else if (vocScore < 200) {
      vocGrade = "A1+";
    } else if (vocScore === 200) {
      vocGrade = "A2";
    } else if (vocScore < 300) {
      vocGrade = "A2+";
    } else if (vocScore === 300) {
      vocGrade = "B1";
    } else if (vocScore < 400) {
      vocGrade = "B1+";
    } else if (vocScore === 400) {
      vocGrade = "B2";
    } else if (vocScore < 500) {
      vocGrade = "B2+";
    } else if (vocScore === 500) {
      vocGrade = "C1";
    } else if (vocScore < 600) {
      vocGrade = "C1+";
    } else {
      vocGrade = "C2";
    }

    // third reading

    const readingAnswers = answers.reading;

    const readingQIds = Object.keys(readingAnswers);

    const readongCorrectAnswers = await pool.query(
      `
    SELECT id , correct_answer , cefr_level , difficulty From reading_questions

    WHERE id =  ANY($1)
    `,
      [readingQIds],
    );

    let readingScore = 0;

    const readingLevelScores = {
      A1: { earned: 0, max: 0 },
      A2: { earned: 0, max: 0 },
      B1: { earned: 0, max: 0 },
      B2: { earned: 0, max: 0 },
      C1: { earned: 0, max: 0 },
      C2: { earned: 0, max: 0 },
    };

    for (const [readingQuestionId, readingUserAnswer] of Object.entries(
      readingAnswers,
    )) {
      const readingCorrectAnswer = readongCorrectAnswers.rows.find(
        (answers) => answers.id === readingQuestionId,
      );
      if (readingCorrectAnswer) {
        const level = readingCorrectAnswer.cefr_level;
        const weight = difficultyWeights[readingCorrectAnswer.difficulty];
        readingLevelScores[level].max += weight;

        if (readingUserAnswer === readingCorrectAnswer.correct_answer) {
          readingLevelScores[level].earned += weight;
        }
      }
    }

    const readingPercentage = {};

    for (const [level, scores] of Object.entries(readingLevelScores)) {
      if (scores.max > 0) {
        readingPercentage[level] = (scores.earned / scores.max) * 100;
      } else {
        readingPercentage[level] = 0;
      }
    }

    let readingLevel = "Pre-A1";

    if (readingPercentage.A1 >= 80) {
      readingLevel = "A1";
    }

    if (readingLevel === "A1" && readingPercentage.A2 >= 80) {
      readingLevel = "A2";
    }

    if (readingLevel === "A2" && readingPercentage.B1 >= 80) {
      readingLevel = "B1";
    }

    if (readingLevel === "B1" && readingPercentage.B2 >= 80) {
      readingLevel = "B2";
    }

    if (readingLevel === "B2" && readingPercentage.C1 >= 80) {
      readingLevel = "C1";
    }

    if (readingLevel === "C1" && readingPercentage.C2 >= 80) {
      readingLevel = "C2";
    }

    if (readingLevel === "Pre-A1") {
      readingScore = Math.min(
        99,
        Math.floor((readingPercentage.A1 / 80) * 100),
      );
    }

    if (readingLevel === "A1") {
      readingScore =
        100 + Math.min(99, Math.floor((readingPercentage.A2 / 80) * 100));
    }

    if (readingLevel === "A2") {
      readingScore =
        200 + Math.min(99, Math.floor((readingPercentage.B1 / 80) * 100));
    }

    if (readingLevel === "B1") {
      readingScore =
        300 + Math.min(99, Math.floor((readingPercentage.B2 / 80) * 100));
    }

    if (readingLevel === "B2") {
      readingScore =
        400 + Math.min(99, Math.floor((readingPercentage.C1 / 80) * 100));
    }

    if (readingLevel === "C1") {
      readingScore =
        500 + Math.min(99, Math.floor((readingPercentage.C2 / 80) * 100));
    }

    if (readingLevel === "C2") {
      readingScore = 600;
    }

    let readingGrade = "A1";

    if (readingScore < 100) {
      readingGrade = "Pre-A1";
    } else if (readingScore < 200) {
      readingGrade = "A1+";
    } else if (readingScore === 200) {
      readingGrade = "A2";
    } else if (readingScore < 300) {
      readingGrade = "A2+";
    } else if (readingScore === 300) {
      readingGrade = "B1";
    } else if (readingScore < 400) {
      readingGrade = "B1+";
    } else if (readingScore === 400) {
      readingGrade = "B2";
    } else if (readingScore < 500) {
      readingGrade = "B2+";
    } else if (readingScore === 500) {
      readingGrade = "C1";
    } else if (readingScore < 600) {
      readingGrade = "C1+";
    } else {
      readingGrade = "C2";
    }

    // Fourth Listening

    const listeningAnswers = answers.listening;

    const listeningDifficultyWeights = {
      easy: 1,
      medium: 2,
      hard: 3,
    };

    const listeningQIds = Object.keys(listeningAnswers);

    const listeningCorrectAnswers = await pool.query(
      `
    SELECT id , correct_answer , cefr_level , difficulty From listening_questions

    WHERE id =  ANY($1)
    `,
      [listeningQIds],
    );

    let listeningScore = 0;

    const listeningLevelScores = {
      A1: { earned: 0, max: 0 },
      A2: { earned: 0, max: 0 },
      B1: { earned: 0, max: 0 },
      B2: { earned: 0, max: 0 },
      C1: { earned: 0, max: 0 },
      C2: { earned: 0, max: 0 },
    };

    for (const [listeningQuestionId, listeningUserAnswer] of Object.entries(
      listeningAnswers,
    )) {
      const listeningCorrectAnswer = listeningCorrectAnswers.rows.find(
        (answers) => answers.id === listeningQuestionId,
      );
      if (listeningCorrectAnswer) {
        const level = String(listeningCorrectAnswer.cefr_level)
          .trim()
          .toUpperCase();

        const difficultyKey = String(listeningCorrectAnswer.difficulty)
          .trim()
          .toLowerCase();

        const weight = listeningDifficultyWeights[difficultyKey];
        listeningLevelScores[level].max += weight;

        if (listeningUserAnswer === listeningCorrectAnswer.correct_answer) {
          listeningLevelScores[level].earned += weight;
        }
      }
    }

    const listeningPercentage = {};

    for (const [level, scores] of Object.entries(listeningLevelScores)) {
      if (scores.max > 0) {
        listeningPercentage[level] = (scores.earned / scores.max) * 100;
      } else {
        listeningPercentage[level] = 0;
      }
    }

    let listeningLevel = "Pre-A1";

    if (listeningPercentage.A1 >= 80) {
      listeningLevel = "A1";
    }

    if (listeningLevel === "A1" && listeningPercentage.A2 >= 80) {
      listeningLevel = "A2";
    }

    if (listeningLevel === "A2" && listeningPercentage.B1 >= 80) {
      listeningLevel = "B1";
    }

    if (listeningLevel === "B1" && listeningPercentage.B2 >= 80) {
      listeningLevel = "B2";
    }

    if (listeningLevel === "B2" && listeningPercentage.C1 >= 80) {
      listeningLevel = "C1";
    }

    if (listeningLevel === "C1" && listeningPercentage.C2 >= 80) {
      listeningLevel = "C2";
    }

    if (listeningLevel === "Pre-A1") {
      listeningScore = Math.min(
        99,
        Math.floor((listeningPercentage.A1 / 80) * 100),
      );
    }

    if (listeningLevel === "A1") {
      listeningScore =
        100 + Math.min(99, Math.floor((listeningPercentage.A2 / 80) * 100));
    }

    if (listeningLevel === "A2") {
      listeningScore =
        200 + Math.min(99, Math.floor((listeningPercentage.B1 / 80) * 100));
    }

    if (listeningLevel === "B1") {
      listeningScore =
        300 + Math.min(99, Math.floor((listeningPercentage.B2 / 80) * 100));
    }

    if (listeningLevel === "B2") {
      listeningScore =
        400 + Math.min(99, Math.floor((listeningPercentage.C1 / 80) * 100));
    }

    if (listeningLevel === "C1") {
      listeningScore =
        500 + Math.min(99, Math.floor((listeningPercentage.C2 / 80) * 100));
    }

    if (listeningLevel === "C2") {
      listeningScore = 600;
    }

    let listeningGrade = "A1";

    if (listeningScore < 100) {
      listeningGrade = "Pre-A1";
    } else if (listeningScore < 200) {
      listeningGrade = "A1+";
    } else if (listeningScore === 200) {
      listeningGrade = "A2";
    } else if (listeningScore < 300) {
      listeningGrade = "A2+";
    } else if (listeningScore === 300) {
      listeningGrade = "B1";
    } else if (listeningScore < 400) {
      listeningGrade = "B1+";
    } else if (listeningScore === 400) {
      listeningGrade = "B2";
    } else if (listeningScore < 500) {
      listeningGrade = "B2+";
    } else if (listeningScore === 500) {
      listeningGrade = "C1";
    } else if (listeningScore < 600) {
      listeningGrade = "C1+";
    } else {
      listeningGrade = "C2";
    }

    console.log("Reading final result:", {
      Grammarscore: grammarScore,

      Grammarlevel: grammarLevel,

      Grammargrade: grammarGrade,

      Vocabularyscore: vocScore,

      Vocabularylevel: vocLevel,

      Vocabularygrade: vocGrade,

      Readingscore: readingScore,

      Readinglevel: readingLevel,

      Readinggrade: readingGrade,

      listeningscore: listeningScore,

      listeninglevel: listeningLevel,

      listeninggrade: listeningGrade,
    });

    const overallScore = Math.floor(
      (grammarScore + vocScore + readingScore + listeningScore) / 4,
    );

    let finalGrade = "--";

    if (overallScore < 100) {
      finalGrade = "Pre-A1";
    } else if (overallScore === 100) {
      finalGrade = "A1";
    } else if (overallScore <= 199) {
      finalGrade = "A1+";
    } else if (overallScore === 200) {
      finalGrade = "A2";
    } else if (overallScore <= 299) {
      finalGrade = "A2+";
    } else if (overallScore === 300) {
      finalGrade = "B1";
    } else if (overallScore <= 399) {
      finalGrade = "B1+";
    } else if (overallScore === 400) {
      finalGrade = "B2";
    } else if (overallScore <= 499) {
      finalGrade = "B2+";
    } else if (overallScore === 500) {
      finalGrade = "C1";
    } else if (overallScore <= 599) {
      finalGrade = "C1+";
    } else {
      finalGrade = "C2";
    }

    await pool.query(
      `
  INSERT INTO core_scores(
  user_id,

  grammar_score,

  vocabulary_score,

  reading_score,

  listening_score,

  grammar_grade,

  vocabulary_grade,

  reading_grade,

  listening_grade,

  overall_score,

  final_grade
  
  )
  VALUES($1 , $2 , $3 , $4 , $5 , $6 , $7 , $8, $9, $10, $11)

  ON CONFLICT (user_id)
  DO UPDATE SET
    grammar_score = EXCLUDED.grammar_score,
    vocabulary_score = EXCLUDED.vocabulary_score,
    reading_score = EXCLUDED.reading_score,
    listening_score = EXCLUDED.listening_score,
    grammar_grade = EXCLUDED.grammar_grade,
    vocabulary_grade = EXCLUDED.vocabulary_grade,
    reading_grade = EXCLUDED.reading_grade,
    listening_grade = EXCLUDED.listening_grade,
    overall_score = EXCLUDED.overall_score,
    final_grade = EXCLUDED.final_grade,
    created_at = CURRENT_TIMESTAMP
  
  `,
      [
        userId,
        grammarScore,
        vocScore,
        readingScore,
        listeningScore,
        grammarGrade,
        vocGrade,
        readingGrade,
        listeningGrade,
        overallScore,
        finalGrade,
      ],
    );


    return res.status(200).json({
  status: "success",
  message: "Core test submitted successfully",
  report: {
    grammar_score: grammarScore,
    vocabulary_score: vocScore,
    reading_score: readingScore,
    listening_score: listeningScore,
    grammar_grade: grammarGrade,
    vocabulary_grade: vocGrade,
    reading_grade: readingGrade,
    listening_grade: listeningGrade,
    overall_score: overallScore,
    final_grade: finalGrade
  }
});


  } catch (error) {
  console.error(error);

  return res.status(500).json({
    status: "error",
    message: "Failed to calculate core test score"
  });
}
};

const getReport = async (req, res) => {
 
  try {
    const userId = req.user.userId;

    const getScores = await pool.query(
      `
      SELECT
        grammar_score,
        vocabulary_score,
        reading_score,
        listening_score,
        grammar_grade,
        vocabulary_grade,
        reading_grade,
        listening_grade,
        overall_score,
        final_grade,
        created_at
      FROM core_scores
      WHERE user_id = $1
      `,
      [userId],
    );

    if (getScores.rows.length === 0) {
      return res.status(404).json({
        status: "error",
        message: "No report found. Please take the Core Test first.",
      });
    }
    return res.status(200).json({
      status: "success",
      report: getScores.rows[0],
    });
  } catch (error) {
    console.error("Get Report Error:", error);

    return res.status(500).json({
      status: "error",
      message: "Internal server error",
    });
  }
};
module.exports = {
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
};
