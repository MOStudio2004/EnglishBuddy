import "./Login.css";
import Logo from "../../assets/LOGO.png";
import { GoogleLogin } from "@react-oauth/google";
import bg from "../Login/Register page t.png"
import { Mail, LockKeyhole, EyeOff } from "lucide-react";
import { Link } from "react-router";
import { useState } from "react";
function Login() {
    //const [email,setEmail] = useState("");
    //const [password,setPassword] = useState("");
      const [message, setMessage] = useState("");
  const [status, setStatus] = useState("")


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
          <h1 className="sub-head-reg">Create Your Account</h1>
          <p className="reg-box-para">
            Start your English journey with EnglishBuddy.
          </p>
          <GoogleLogin 
            onSuccess={async (credentialResponse) => {

              const idToken = credentialResponse.credential;

              try {
                const response = await fetch(
                  "http://localhost:5000/api/auth/login",
                  {
                    method: "POST",
                    headers: {
                      "Content-Type": "application/json",
                    },
                    body: JSON.stringify({ idToken  }),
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
          />
          <div className="email-divider">
            <span>or sign in with email</span>
          </div>
          <form action="">
          <div className="input-box">
            <Mail size={22} />
            <input type="email" placeholder="Email Address" />
          </div>

          <div className="input-box">
            <LockKeyhole size={22} />
            <input type="password" placeholder="Password" />
            <EyeOff size={22} className="eye-icon" />
          </div> 
          </form>
          <p className={status === "success"? "success":"error"}>{message}</p>
          <button className="create-btn" type="submit">Login</button>
          <p className="login-para">Don't have an account?<Link className="login-link" to="register"> Register</Link></p>
        </div>
      </main>
    </>
  );
}

export default Login;
