require("dotenv").config();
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

async function testEmail() {
  try {
    const info = await transporter.sendMail({
      from: `"EnglishBuddy" <${process.env.EMAIL_USER}>`,
      to: "mm0466227@gmail.com",
      subject: "EnglishBuddy OTP Test",
      text: "Your email verification system is working!",
    });

    console.log("Email sent successfully:", info.messageId);
  } catch (error) {
    console.error("Email sending failed:", error.message);
  }
}

testEmail();