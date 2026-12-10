
const pool = require("../config/db");
const { sendOTPEmail } = require("../utils/email");
const { generateOTP, hashOTP, verifyOTP } = require("../utils/otp");


const createOTP = async (userId, userEmail) => {
  const otp = generateOTP();
  const otpHash = hashOTP(otp);
  const expiresAt = new Date(Date.now() + 5 * 60 * 1000);

  let otpId;



  const client = await pool.connect();


try {
  await client.query("BEGIN");

  // 1. إنشاء OTP جديد
  const result = await client.query(
    `INSERT INTO email_otps
     (user_id, otp_hash, purpose, expires_at)
     VALUES ($1, $2, $3, $4)
     RETURNING id`,
    [userId, otpHash, "register", expiresAt]
  );

  otpId = result.rows[0].id;

  // 2. إلغاء أي OTP قديم غير مستخدم
  await client.query(
    `UPDATE email_otps
     SET consumed_at = NOW()
     WHERE user_id = $1
     AND purpose = $2
     AND consumed_at IS NULL
     AND id <> $3`,
    [userId, "register", otpId]
  );

  // 3. تثبيت التغييرات
  await client.query("COMMIT");

} catch (error) {
  try {
    await client.query("ROLLBACK");
  } catch (rollbackError) {
    console.error("Rollback failed:", rollbackError.message);
  }

  throw error;
} finally {
  client.release();
}



try {
  await sendOTPEmail(userEmail, otp);
} catch (error) {
  try {
    await pool.query(
      `UPDATE email_otps
       SET consumed_at = NOW()
       WHERE id = $1`,
      [otpId]
    );
  } catch (cleanupError) {
    console.error("OTP cleanup failed:", cleanupError.message);
  }

  throw error;
}


  return {
    success: true,
    message: "OTP sent successfully",
  };
};


const verifyRegistrationOTP = async (userId, otp) => {
  const client = await pool.connect();
  let invalidOTP = false;

  try {
    await client.query("BEGIN");

    const result = await client.query(
      `SELECT id, otp_hash, expires_at, attempts
       FROM email_otps
       WHERE user_id = $1
       AND purpose = $2
       AND consumed_at IS NULL
       ORDER BY created_at DESC
       LIMIT 1
       FOR UPDATE`,
      [userId, "register"]
    );

    const verification = result.rows[0];

    if (!verification) {
      throw new Error("No active OTP found");
    }

    // Check expiration
    if (new Date(verification.expires_at) < new Date()) {
      throw new Error("OTP has expired");
    }

    // Check maximum attempts
    if (verification.attempts >= 5) {
      throw new Error("Maximum OTP attempts exceeded");
    }

    // Verify OTP
    const isValid = verifyOTP(otp, verification.otp_hash);

    if (!isValid) {
      await client.query(
        `UPDATE email_otps
         SET attempts = attempts + 1
         WHERE id = $1`,
        [verification.id]
      );

      await client.query("COMMIT");
      invalidOTP = true;

    } else {
      // Mark OTP as consumed
      await client.query(
        `UPDATE email_otps
         SET consumed_at = NOW()
         WHERE id = $1`,
        [verification.id]
      );

      // Verify user email
      await client.query(
        `UPDATE users
         SET email_verified = true,
             updated_at = NOW()
         WHERE id = $1`,
        [userId]
      );

      await client.query("COMMIT");
    }

  } catch (error) {
    try {
      await client.query("ROLLBACK");
    } catch (rollbackError) {
      console.error("Rollback failed:", rollbackError.message);
    }

    throw error;

  } finally {
    client.release();
  }

  if (invalidOTP) {
    throw new Error("Invalid OTP");
  }

  return {
    success: true,
    message: "Email verified successfully",
  };
};

module.exports = {
  createOTP,
  verifyRegistrationOTP,
};
