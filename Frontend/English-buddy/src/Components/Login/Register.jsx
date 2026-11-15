import "./Login.css";
import bg from "../Login/Register page t.png";
import { UserRound, Mail, LockKeyhole, EyeOff } from "lucide-react";
import { Link } from "react-router";
import { GoogleLogin } from "@react-oauth/google";
import { useState } from "react";
import googleLogo from "../../assets/google-color.svg"
function Register() {
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [fullName , setFullName] = useState("");
  const [email,setEmail] = useState("");
  const [password,setPassword] = useState("");
  const [confirmPassword,setConfirmPassword] = useState("");  
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState("")
  async function handleRegister(e) {
    e.preventDefault();

    if (!acceptedTerms) {
      alert("Please accept Terms of Service and Privacy Policy");
      return;
    }
    
    if(password !== confirmPassword){
      setStatus("error");
      setMessage("Password do not match")
      return
    }
    try{
     const response = await fetch(
      "http://localhost:5000/api/auth/reg",
      {
        method:"POST",
        headers:{
          "Content-Type":"application/json",
        },
        body:JSON.stringify({
        fullName,
        email,
        password,
        acceptedTerms
        })
      }
     );
     const data = await response.json()

     if (!response.ok) {
  setStatus("error");
  setMessage(data.message || "Registration Failed Please Try again later");
  return;
}

setStatus("success");
setMessage(data.message);

    }catch(error){
    console.error("Network error:", error);
  setStatus("error");
  setMessage("Connection failed. Please try again.");
    }
  }
  return (
    <>
      <main className="reg-page">
        <div className="desktop-view">
          <img className="desk" src={bg} alt="bg" />
        </div>
        <div className="Reg-box">
          <h2 className="reg-box-title">
            
            EnglishBuddy
          </h2>
          <h1 className="sub-head-reg">Create Your Account</h1>
          <p className="reg-box-para">
            Start your English journey with EnglishBuddy.
          </p>
          {acceptedTerms ? (
          <GoogleLogin 
            onSuccess={async (credentialResponse) => {
              if (!acceptedTerms) {
                 setStatus("error");
                 setMessage("Pleas agree to Terms of use and Policy")
                return;
              }
              const idToken = credentialResponse.credential;

              try {
                const response = await fetch(
                  "http://localhost:5000/api/auth/google",
                  {
                    method: "POST",
                    headers: {
                      "Content-Type": "application/json",
                    },
                    body: JSON.stringify({ idToken , acceptedTerms }),
                  },
                );

                const data = await response.json();
               

                if(!response.ok){
                  setStatus("error");
                  setMessage(data.message || "Google registiration failed");
                  return
                }

                setStatus("success");
                setMessage(data.message);

              } catch  {
                setStatus("error");
                setMessage("Registration Failed Please again Try later")
              }
            }}
            onError={() => {
              setStatus("error");
              setMessage("Google login Failed Please Try again later")
            }}
          />) : ( <button className="google-btn" type="button" onClick={() => {setStatus("error"); setMessage("Pleas agree to Terms of use and Policy")}}> <img className="google-img" src={googleLogo} alt="logo" /> Sign in With Google</button>)}
          <div className="email-divider">
            <span>or sign up with email</span>
          </div>
          <form onSubmit={handleRegister}>
            <div className="input-box">
              <UserRound size={22} />
              <input value={fullName} onChange={(e) => setFullName(e.target.value)} type="text" placeholder="Full Name" />
            </div>

            <div className="input-box">
              <Mail size={22} />
              <input value={email} onChange={(e) => setEmail(e.target.value)} type="email" placeholder="Email Address" />
            </div>

            <div className="input-box">
              <LockKeyhole size={22} />
              <input value={password} onChange={(e) => setPassword(e.target.value)} type="password" placeholder="Password" />
              <EyeOff size={22} className="eye-icon" />
            </div>

            <div className="input-box">
              <LockKeyhole size={22} />
              <input value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} type="password" placeholder="Confirm Password" />
              <EyeOff size={22} className="eye-icon" />
            </div>
            <div className="terms">
              <input
                className="check-box"
                type="checkbox"
                id="agree"
                required
                checked={acceptedTerms}
                onChange={(e) => setAcceptedTerms(e.target.checked)}
              />

              <label className="terms-agree" htmlFor="agree">
                I agree to
                <a className="terms-link" href="/terms">
                  {" "}
                  Terms of Service{" "}
                </a>
                and
                <a className="terms-link" href="/privacy">
                  {" "}
                  Privacy Policy
                </a>
              </label>
            </div>
            <button className="create-btn" type="submit">
              Create Account
            </button>
            <p className={status === "success"? "success":"error"}>{message}</p>
          </form>
          <p className="login-para">
            Already have an account?
            <Link className="login-link" to="/">
              {" "}
              Login
            </Link>
          </p>
        </div>
      </main>
    </>
  );
}

export default Register;
