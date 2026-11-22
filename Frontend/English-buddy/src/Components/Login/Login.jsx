import "./Login.css";
import Logo from "../../assets/LOGO.png";
import { GoogleLogin } from "@react-oauth/google";
import bg from "../Login/Register page t.png";
import { Mail, LockKeyhole, EyeOff , Eye } from "lucide-react";
import { Link } from "react-router";
import { useState } from "react";
import { useNavigate } from "react-router";
function Login() {
  const [email,setEmail] = useState("");
  const [password,setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState("");
const [csrfToken, setCsrfToken] = useState("");
const [eye , setEye] = useState(false);
const navigate = useNavigate();
async function handleLogin(e) {
  e.preventDefault();
try {
  const response = await fetch(
      "http://localhost:5000/api/auth/login",
      {
        method:"POST",
        credentials: "include",
        headers:{
          "Content-Type":"application/json",
        },
        body:JSON.stringify({
        email,
        password,
        })
      }
     );
     const data = await response.json()

     if (!response.ok) {
  setStatus("error");
  setMessage(data.message || "Login Failed Please Try again later");
  return;
}

const csrfResponse = await fetch(
  "http://localhost:5000/api/auth/csrf-token",
  {
    method: "GET",
    credentials: "include",
  }
);

const csrfData = await csrfResponse.json();

if (!csrfResponse.ok) {
  throw new Error(csrfData.message || "Failed to get CSRF token");
}

if (!csrfData.csrfToken) {
  throw new Error("CSRF token is missing");
}

setCsrfToken(csrfData.csrfToken);

setStatus("success");
setMessage(data.message);
console.log("Login successful - navigating to Home");
navigate("/Home", { replace: true });
} catch  {
      console.error("Login request failed");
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
            <img className="title-image" src={Logo} alt="english buddy logo" />
            EnglishBuddy
          </h2>
          <h1 className="sub-head-reg">Welcome Back!</h1>
          <p className="reg-box-para">
            Continue your English journey with EnglishBuddy.
          </p>
          <GoogleLogin
            onSuccess={async (credentialResponse) => {
              const idToken = credentialResponse.credential;

              try {
                const response = await fetch(
                  "http://localhost:5000/api/auth/google/login",
                  {
                    method: "POST",
                    credentials: "include",
                    headers: {
                      "Content-Type": "application/json",
                    },
                    body: JSON.stringify({ idToken }),
                  },
                );

                const data = await response.json();

                if (!response.ok) {
                  setStatus("error");
                  setMessage(data.message || "Google login failed");
                  return;
                }

              
                const csrfResponse = await fetch(
                  "http://localhost:5000/api/auth/csrf-token",
                  {
                    method: "GET",
                    credentials: "include",
                  },
                );

                const csrfData = await csrfResponse.json();

                if (!csrfResponse.ok) {
                  throw new Error(
                    csrfData.message || "Failed to get CSRF token",
                  );
                }
                 if (!csrfData.csrfToken) {
  throw new Error("CSRF token is missing");
}


            setCsrfToken(csrfData.csrfToken);
              setStatus("success");
                setMessage(data.message);
                navigate("/Home", { replace: true });
              } catch {
                setStatus("error");
                setMessage("Google login failed. Please try again later");
              }
            }}
            onError={() => {
              setStatus("error");
              setMessage("Google login Failed Please Try again later");
            }}
          />
          <div className="email-divider">
            <span>or sign in with email</span>
          </div>
          <form onSubmit={handleLogin}>
            <div className="input-box">
              <Mail size={22} />
              <input value={email} onChange={(e) => setEmail(e.target.value)} type="email" placeholder="Email Address" required  />
            </div>

            <div className="input-box">
              <LockKeyhole size={22} />
              <input value={password} onChange={(e) => setPassword(e.target.value)} type={eye ? "text" : "password"} placeholder="Password" required />
              <button type="button" className="eye-btn" onClick={() => setEye(!eye)}>{eye ? <Eye size={22} /> : <EyeOff size={22} />}</button>
            </div>
                      <button className="create-btn" type="submit">
            Login
          </button>
          </form>
          <p className={status === "success" ? "success" : "error"}>
            {message}
          </p>

          <p className="login-para">
            Don't have an account?
            <Link className="login-link" to="register">
              {" "}
              Register
            </Link>
          </p>
        </div>
      </main>
    </>
  );
}

export default Login;
