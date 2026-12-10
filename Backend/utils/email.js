
const nodemailer = require("nodemailer");

const transporter = nodemailer.createTransport({
  host: "smtp.gmail.com",
  port: 587,
  secure: false,
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

const sendOTPEmail = async (email, otp) => {
  try {
    const info = await transporter.sendMail({
      from: `"EnglishBuddy" <${process.env.EMAIL_USER}>`,
      to: email,
      subject: "Your EnglishBuddy Verification Code",
      text: `Your verification code is: ${otp}. It expires in 5 minutes.`,
      html: `
        <div style="font-family: Arial; padding: 24px;">
          <h2>EnglishBuddy</h2>
          <p>Your verification code is:</p>
          <h1 style="letter-spacing: 8px;">${otp}</h1>
          <p>This code expires in 5 minutes.</p>
          <p>If you didn't request this code, ignore this email.</p>
        </div>
      `,
    });

    return info;
  } catch (error) {
    console.error("OTP email sending failed:", error.message);
    throw error;
  }
};

module.exports = { sendOTPEmail };