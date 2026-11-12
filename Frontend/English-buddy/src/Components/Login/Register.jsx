import "./Login.css";
import Logo from "../../assets/LOGO.png";
import google from "../../assets/google-color.svg";
import bg from "../Login/Register page t.png"
import { UserRound, Mail, LockKeyhole, EyeOff } from "lucide-react";
import { Link } from "react-router";

function Register() {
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
            <span>or sign up with email</span>
          </div>
          <div className="input-box">
            <UserRound size={22} />
            <input type="text" placeholder="Full Name" />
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

          <div className="input-box">
            <LockKeyhole size={22} />
            <input type="password" placeholder="Confirm Password" />
            <EyeOff size={22} className="eye-icon" />
          </div>
          <div className="terms">
            <input className="check-box" type="checkbox" id="agree" required />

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
          <button className="create-btn" type="submit">Create Account</button>
          <p className="login-para">Already have an account?<Link className="login-link" to="/"> Login</Link></p>
        </div>
      </main>
    </>
  );
}

export default Register;
