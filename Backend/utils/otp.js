
const crypto = require("crypto");

// Generate a cryptographically secure 6-digit OTP
const generateOTP = () => {
  return crypto.randomInt(100000, 1000000).toString();
};

// Create HMAC hash for OTP
const hashOTP = (otp) => {
  return crypto
    .createHmac("sha256", process.env.OTP_SECRET)
    .update(otp)
    .digest("hex");
};

// Compare entered OTP with stored hash
const verifyOTP = (otp, storedHash) => {
  const inputHash = hashOTP(otp);

  const inputBuffer = Buffer.from(inputHash, "hex");
  const storedBuffer = Buffer.from(storedHash, "hex");

  if (inputBuffer.length !== storedBuffer.length) {
    return false;
  }

  return crypto.timingSafeEqual(inputBuffer, storedBuffer);
};

module.exports = {
  generateOTP,
  hashOTP,
  verifyOTP,
};
