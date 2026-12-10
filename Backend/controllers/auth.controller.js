const pool = require("../config/db");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken")
const { OAuth2Client } = require("google-auth-library");
const {
  createOTP,
  verifyRegistrationOTP
} = require("../Services/otp.service");
//cREATE GOOGLE CLIENT

const googleClient = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

const register = async (req, res) => {
  // get data from frontend
  const { fullName, email, password, acceptedTerms } = req.body || {};


    // check terms
  if(acceptedTerms !== true){
    return res.status(400).json({
      status:"error",
      message:"Please accept Terms of Service and Privacy Policy"
    })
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

await createOTP(
  newUser.rows[0].id,
  newUser.rows[0].email
);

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




const verifyEmailOTP = async (req ,res) => {
  const {userId , otp } = req.body || {};


  //validate input

  if(typeof userId !== "string" || typeof otp !== "string"){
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
    const result  = await pool.query(`
      SELECT id, full_name , email
      FROM users
      WHERE id = $1 AND email_verified = true
      `, [userId]);

          if (result.rows.length === 0) {
      return res.status(404).json({
        status: "error",
        message: "User not found",
      });
    }

        const user = result.rows[0];

        //jwt

        const token = jwt.sign(
          {userId:user.id},
          process.env.JWT_SECRET,
          {expiresIn:"7d"}
        );


        //store jwt in cookie

        res.cookie("token" , token , {
          httpOnly:true,
          secure:process.env.NODE_ENV === "production",
          sameSite:"lax",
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
}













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
      [payload.sub]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        status: "error",
        message: "Google account not found. Please register first.",
      });
    }

    const user = result.rows[0];

    const token = jwt.sign(
      { userId: user.id },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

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
      [email, payload.sub]
    );

    if (existingUser.rows.length > 0) {
      return res.status(409).json({
        status: "error",
        message: "An account with this email already exists. Please sign in.",
      });
    }

    const fullName = (
      payload.name?.trim() || email.split("@")[0]
    ).slice(0, 100);

    const newUser = await pool.query(
      `INSERT INTO users
      (full_name, email, password_hash, email_verified, google_sub, terms_accepted_at, terms_version)
      VALUES ($1, $2, NULL, TRUE, $3, NULL, NULL)
      RETURNING id, full_name, email, email_verified, created_at`,
      [fullName, email, payload.sub]
    );

    const token = jwt.sign(
      { userId: newUser.rows[0].id },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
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



  try{

        // input validation
  if (
    typeof password !== "string" ||
    typeof email !== "string"
  ) {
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
  [cleanEmail]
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
  const isPasswordValid = await bcrypt.compare(password,result.rows[0].password_hash);

  if(!isPasswordValid){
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
    {userId: result.rows[0].id },
    process.env.JWT_SECRET,
    {expiresIn: "7d"}
  );


  // store jwt in token
  
  res.cookie("token" , token , {
    httpOnly:true,
    secure:process.env.NODE_ENV === "production",
    sameSite:"lax",
    maxAge: 7 * 24 *60 * 60 * 1000,

  });

  return res.status(200).json({
    status:"success",
    message:"Login successful",
    user:{
      id: result.rows[0].id,
      fullName:result.rows[0].full_name,
      email:cleanEmail,
    },
  });

  }catch(error){
    console.error("Login error:", error.message);
    return res.status(500).json({
      status:"error",
      message:"Internal server error"
    })
   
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
      [userId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        status: "error",
        message: "User not found"
      });
    }

    return res.status(200).json({
      status: "success",
      user: result.rows[0]
    });

  } catch (error) {
    console.error("Get current user error:", error.message);

    return res.status(500).json({
      status: "error",
      message: "Internal server error"
    });
  }
};


const logOut = async (req,res) => {
  res.clearCookie("token",{
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite:"lax",
    path:"/",
  });

  return res.status(200).json({
    status:"success",
    message:"Logout successful",
  });
};


const changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword, confirmPassword } =
      req.body || {};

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
      [userId]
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
      user.password_hash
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
      [newPasswordHash, userId]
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

module.exports = {
  register,
  login,
  googleLogin,
  googleRegister,
  getMe,
  logOut,
  changePassword,
  verifyEmailOTP
};
