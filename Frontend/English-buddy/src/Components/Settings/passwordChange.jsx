import "./personalInfo.css";
import { Link } from "react-router";
import { useContext } from "react";
import { ThemeContext } from "../../../context/ThemeContext";
import Logo from "../../assets/home-logo.png";
import LogoTwo from "../../assets/home-logo-white.png";
import { LockKeyhole, EyeOff, Eye } from "lucide-react";
import "../Login/Login.css";
import { useState, useEffect } from "react";
function Password() {
  const { isDarkMode, setIsDarkMode } = useContext(ThemeContext);
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [currentPassword, setCurrentPassword] = useState("");

  const [eye, setEye] = useState(false);
   const [eyeCurr, setEyeCurr] = useState(false);
  const [eyeConf, setEyeConf] = useState(false);
  const [isGoogleAccount, setIsGoogleAccount] = useState(null);
  const [isLoadingAccount, setIsLoadingAccount] = useState(true);
  const [accountError, setAccountError] = useState("");
  const [csrfToken, setCsrfToken] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  useEffect(() => {
    async function getUserAccount() {
      try {
        const response = await fetch("http://localhost:5000/api/auth/me", {
          method: "GET",
          credentials: "include",
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Failed to fetch account");
        }

        setIsGoogleAccount(data.user.is_google_account);

        const csrfResponse = await fetch(
          "http://localhost:5000/api/auth/csrf-token",
          {
            method: "GET",
            credentials: "include",
          },
        );

        const csrfData = await csrfResponse.json();

        if (!csrfResponse.ok || !csrfData.csrfToken) {
          throw new Error("Failed to get CSRF token");
        }

        setCsrfToken(csrfData.csrfToken);
      } catch (error) {
        console.error("Account fetch failed:", error.message);
        setAccountError("Unable to verify your account. Please try again.");
      } finally {
        setIsLoadingAccount(false);
      }
    }

    getUserAccount();
  }, []);

  function handleCancelBtn() {
    setCurrentPassword("");
    setConfirmPassword("");
    setPassword("");
  }

  async function handleChangePassword(e) {
    e.preventDefault();
    setAccountError("");
    setSuccessMessage("");

    if (!password || !confirmPassword || !currentPassword) {
      setAccountError("All fields are required.");
      return;
    }

    try {
      const response = await fetch(
        "http://localhost:5000/api/auth/changePassword",
        {
          method: "POST",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
            "x-csrf-token": csrfToken,
          },
          body: JSON.stringify({
            currentPassword,
            newPassword: password,
            confirmPassword,
          }),
        },
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to change password");
      }

      setSuccessMessage(data.message || "Password changed successfully.");

      setCurrentPassword("");
      setPassword("");
      setConfirmPassword("");
    } catch (error) {
      setAccountError(error.message);
    }
  }

  return (
    <>
      <main className="settings-page">
        <aside className="side-bar">
          <img
            className="sidebar-home-logo"
            src={isDarkMode ? LogoTwo : Logo}
            alt="EnglishBuddy"
          />
          <Link to="/Home" className="side-bar-link ">
            <i className="fa-solid fa-home" />
            Home
          </Link>
          <Link to="/search" className="side-bar-link">
            <i className="fa-solid fa-book" />
            CEFR TEST
          </Link>
          <Link to="reels" className="side-bar-link">
            <i className="fa-solid fa-spell-check" />
            Grammer Lessons
          </Link>
          <Link to="/chats" className="side-bar-link">
            <i className="fa-solid fa-microphone" />
            Speaking Practice
          </Link>
          <Link to="/notifications" className="side-bar-link">
            <i className="fa-solid  fa-headphones" />
            Listening Practice
          </Link>
          <Link to="/profile" className="side-bar-link">
            <i className="fa-solid fa-pencil" />
            Writing Practice
          </Link>
          <Link to="/tasks" className="side-bar-link">
            <i className="fa-solid fa-book-open" />
            Flash Cards
          </Link>
          <Link to="/tasks" className="side-bar-link">
            <i className="fa-solid fa-tasks" />
            Tasks
          </Link>
          <Link to="/Settings" className="side-bar-link active">
            <i className="fa-solid fa-gear" />
            Settings
          </Link>
          <div className="theme-toggle">
            <span>Dark Mode</span>

            <button
              type="button"
              className={`toggle-btn ${isDarkMode ? "on" : ""}`}
              onClick={() => setIsDarkMode(!isDarkMode)}
              aria-label="Toggle dark mode"
              aria-pressed={isDarkMode}
            >
              <span className="toggle-circle" />
            </button>
          </div>
        </aside>
        <Link to="/Settings" className="back-to-settings">
          <i className="fa-solid fa-gear" />{" "}
          <span className="span-setting">Settings</span> /{" "}
          <span className="personal-span">Change Password</span>
        </Link>

        <h1 className="personal-title">Change Password</h1>
        <p className="personal-para">
          Update your password to keep your account secure.
        </p>

        <div className="change-box">
          {isGoogleAccount === true && (
            <div className="google-account-message">
              <p>You signed in using Google.</p>
              <p>
                Your password is managed by Google. You cannot change it here.
              </p>
            </div>
          )}

          {accountError && <p className="error">{accountError}</p>}
          <form onSubmit={handleChangePassword}>
            <div className="input-box">
              <LockKeyhole size={22} />
              <input
                disabled={isLoadingAccount || isGoogleAccount !== false}
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                type={eyeCurr ? "text" : "password"}
                placeholder="Current Password"
              />
              <button
                type="button"
                className="eye-btn"
                onClick={() => setEyeCurr(!eyeCurr)}
              >
                {eyeCurr ? <Eye size={22} /> : <EyeOff size={22} />}
              </button>
            </div>
            <div className="input-box">
              <LockKeyhole size={22} />
              <input
                disabled={isLoadingAccount || isGoogleAccount !== false}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                type={eye ? "text" : "password"}
                placeholder="Password"
                required
              />
              <button
                type="button"
                className="eye-btn"
                onClick={() => setEye(!eye)}
              >
                {eye ? <Eye size={22} /> : <EyeOff size={22} />}
              </button>
            </div>

            <div className="input-box">
              <LockKeyhole size={22} />
              <input
                disabled={isLoadingAccount || isGoogleAccount !== false}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                type={eyeConf ? "text" : "password"}
                placeholder="Confirm Password"
              />
              <button
                type="button"
                className="eye-btn"
                onClick={() => setEyeConf(!eyeConf)}
              >
                {eyeConf ? <Eye size={22} /> : <EyeOff size={22} />}
              </button>
            </div>
            <button
              disabled={isLoadingAccount || isGoogleAccount !== false}
              className="save-btn"
              type="submit"
            >
              Save Changes
            </button>
            <button
              onClick={handleCancelBtn}
              className="discard-btn"
              type="button"
            >
              Cancel
            </button>
            {accountError && <p className="error">{accountError}</p>}

            {successMessage && <p className="success">{successMessage}</p>}
          </form>
        </div>
      </main>

      <nav
        className="nav-bar notifications-mobile-nav"
        aria-label="Main navigation"
      >
        <Link to="/" className="nav-link-mobile" aria-label="Home">
          <i className="fa-solid fa-home" />
        </Link>
        <Link to="/search" className="nav-link-mobile" aria-label="Search">
          <i className="fa-solid fa-search" />
        </Link>
        <Link to="/reels" className="nav-link-mobile" aria-label="Reels">
          <i className="fa-solid fa-video" />
        </Link>
        <Link
          to="/settings"
          className="nav-link-mobile active"
          aria-label="Settings"
        >
          <i className="fa-solid fa-gear" />
        </Link>
        <Link to="/tasks" className="nav-link-mobile" aria-label="Tasks">
          {" "}
          <i className="fa-solid fa-tasks"></i>
        </Link>
        <Link to="/profile" className="nav-link-mobile" aria-label="Profile">
          <i className="fa-solid fa-user" />
        </Link>
      </nav>
    </>
  );
}

export default Password;
