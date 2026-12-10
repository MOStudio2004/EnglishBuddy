
require("dotenv").config();

const { verifyRegistrationOTP } = require("./services/otp.service");

const test = async () => {
  const userId = "2eef5394-64fc-46bc-88b9-2d71305ccd92";

  try {
    const otp = "695887"; // Replace with the OTP from your email

    const result = await verifyRegistrationOTP(userId, otp);

    console.log("Test result:", result.message);
  } catch (error) {
    console.log("Test result:", error.message);
  } finally {
    process.exit();
  }
};

test();
