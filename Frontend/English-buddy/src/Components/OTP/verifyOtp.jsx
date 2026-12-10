import { useLocation } from "react-router";
import { useState, useRef } from "react";
import { useNavigate } from "react-router";
import "./verify.css"
import VerificationLoader from "../VerificationLoader/VerificationLoader";
function OTP() {
  const navigate = useNavigate();
   const location = useLocation();
     const userId = location.state?.userId;
  const email = location.state?.email;
console.log("User ID from navigation:", userId);
  const [otp, setOtp] = useState(Array(6).fill(""));
const [isVerifying, setIsVerifying] = useState(false);
const [error, setError] = useState("");
  
const inputsRef = useRef([]);

const handleChange = (value, index) => {
  if (!/^\d?$/.test(value)) return;

  const newOTP = [...otp];
  newOTP[index] = value;

  setOtp(newOTP);

  if (value && index < 5) {
    inputsRef.current[index + 1].focus();
  }
};

const handleKeyDown = (e, index) => {
  if (e.key === "Backspace") {
    if (otp[index]) {
      const newOTP = [...otp];
      newOTP[index] = "";
      setOtp(newOTP);
    } else if (index > 0) {
      inputsRef.current[index - 1].focus();
    }
  }
};

const handlePaste = (e) => {
  e.preventDefault();

  const pastedData = e.clipboardData
    .getData("text")
    .replace(/\D/g, "")
    .slice(0, 6);

  const newOTP = Array(6).fill("");

  pastedData.split("").forEach((digit, index) => {
    newOTP[index] = digit;
  });

  setOtp(newOTP);

  const nextIndex = Math.min(pastedData.length, 5);
  inputsRef.current[nextIndex].focus();
};

const handleVerify = async () => {
  const otpCode = otp.join("");

  if (otpCode.length !== 6) {
    alert("Please enter the 6-digit verification code");
    return;
  }
  setIsVerifying(true);
  setError("");

    const minimumLoaderTime = new Promise((resolve) =>
    setTimeout(resolve, 800)
  );
  try {
    const response = await fetch(
      "http://localhost:5000/api/auth/verify-email",
      {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          userId,
          otp: otpCode,
        }),
      }
    );

    const data = await response.json();

    if (!response.ok) {
      await minimumLoaderTime;
      setError(data.message || "Verification failed");
      return;
    }
     
    console.log("Verification successful:", data);
    await new Promise((resolve) => setTimeout(resolve, 5000));

    navigate("/Home", { replace: true });

  } catch (error) {
        setError("Something went wrong. Please try again.");
    console.error("Verification error:", error);
  } finally {
    setIsVerifying(false);
  }
};


  return (
    <>
    <div className="otp-box-title">
            <h2>Verify your email</h2>
      <p>We sent a verification code to {email}</p>
    </div>
{isVerifying ? (
  <VerificationLoader />
) : (
  <>
    <div className="otp-box">
      {Array.from({ length: 6 }).map((_, index) => (
        <input
          key={index}
          ref={(el) => (inputsRef.current[index] = el)}
          type="text"
          inputMode="numeric"
          maxLength={1}
          className="otp-input"
          value={otp[index]}
          onChange={(e) => handleChange(e.target.value, index)}
          onKeyDown={(e) => handleKeyDown(e, index)}
          onPaste={index === 0 ? handlePaste : undefined}
        />
      ))}
    </div>

    <div className="submit-btn">
      <button onClick={handleVerify}>Verify Email</button>
    </div>
  </>
)}

{error && <p className="otp-error">{error}</p>}
      </>
  );
}

export default OTP;