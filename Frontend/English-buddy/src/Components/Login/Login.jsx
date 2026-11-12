import "./Login.css";
import Logo from "../../assets/LOGO.png";
import google from "../../assets/google-color.svg";
import bg from "../Login/Register page t.png"
import { Mail, LockKeyhole, EyeOff } from "lucide-react";
import { Link } from "react-router";

function Login() {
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
          <button className="google-btn" type="button">
            <img className="google-img" src={google} alt="googlelogo" />
            Continue With Google
          </button>
          <div className="email-divider">
            <span>or sign in with email</span>
          </div>
          <div className="input-box">
            <Mail size={22} />
            <input type="email" placeholder="Email Address" />
          </div>

          <div className="input-box">
            <LockKeyhole size={22} />
            <input type="password" placeholder="Password" />
            <EyeOff size={22} className="eye-icon" />
          </div>

          <button className="create-btn" type="submit">Create Account</button>
          <p className="login-para">Don't have an account?<Link className="login-link" to="register"> Register</Link></p>
        </div>
      </main>
    </>
  );
}

export default Login;
