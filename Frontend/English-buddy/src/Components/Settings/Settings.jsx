import { Link } from "react-router";
import {
  UserRound,
  KeyRound,
  LockKeyhole,
  Ban,
  CircleHelp,
  FileText,
  ShieldCheck,
} from "lucide-react";
import "./Settings.css";
import { useContext } from "react";
import { ThemeContext } from "../../../context/ThemeContext";

import Logo from "../../assets/home-logo.png";
import LogoTwo from "../../assets/home-logo-white.png";

function Settings() {
  const { isDarkMode, setIsDarkMode } = useContext(ThemeContext);
  return (
    <main className="settings-page">
      <aside className="side-bar">
        <img className="sidebar-home-logo" src={isDarkMode ? LogoTwo : Logo} alt="EnglishBuddy" />
        <Link to="/Home" className="side-bar-link "><i className="fa-solid fa-home" />Home</Link>
        <Link to="/search" className="side-bar-link"><i className="fa-solid fa-book" />CEFR TEST</Link>
        <Link to="reels" className="side-bar-link"><i className="fa-solid fa-spell-check" />Grammer Lessons</Link>
        <Link to="/chats" className="side-bar-link"><i className="fa-solid fa-microphone" />Speaking Practice</Link>
        <Link to="/notifications" className="side-bar-link"><i className="fa-solid  fa-headphones" />Listening Practice</Link>
        <Link to="/profile" className="side-bar-link"><i className="fa-solid fa-pencil" />Writing Practice</Link>
        <Link to="/tasks" className="side-bar-link"><i className="fa-solid fa-book-open" />Flash Cards</Link>
        <Link to="/tasks" className="side-bar-link"><i className="fa-solid fa-tasks" />Tasks</Link>
        <Link to="/Settings" className="side-bar-link active"><i className="fa-solid fa-gear" />Settings</Link>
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
      <h1 className="settings-eyebrow">Settings</h1>

      <p className="settings-para">
        Manage your account,preferences and app settings.
      </p>

      <section className="account-section">
        <p className="account-eyebrow">Account</p>
        <Link className="account-section-link">
          <UserRound className="icon" />
          Personal information{" "}
        </Link>
        <p className="info-ex">Name,email,phone,birthday</p>
        <Link className="account-section-link">
          <KeyRound className="icon" />
          Change password{" "}
        </Link>
        <p className="info-ex">Keep your account secure</p>
        <Link className="account-section-link">
          <LockKeyhole className="icon" />
          Privacy and security{" "}
        </Link>
        <p className="info-ex">Manage your privacy settings</p>
      </section>
<section className="account-section-theme">
  <div className="theme-toggle-settings">
    <span className="dark-word-settings">Dark Mode</span>

    <button
      type="button"
      className={`toggle-btn-settings ${isDarkMode ? "on" : ""}`}
      onClick={() => setIsDarkMode(!isDarkMode)}
      aria-label="Toggle dark mode"
      aria-pressed={isDarkMode}
    >
      <span className="toggle-circle-settings" />
    </button>
  </div>
  </section>
      <section className="account-section">
        <p className="account-eyebrow">Prefrences</p>
        <Link className="account-section-link">
          <Ban className="icon" />
          Blocked accounts
        </Link>
        <p className="info-ex">Manage blocked users</p>
      </section>

      <section className="account-section">
        <p className="account-eyebrow">About</p>
        <Link className="account-section-link">
          <CircleHelp className="icon" />
          Help & Support{" "}
        </Link>
        <p className="info-ex">App version and useful links</p>
        <Link className="account-section-link">
          <FileText className="icon" />
          Terms of service{" "}
        </Link>
        <p className="info-ex">Read our terms</p>
        <Link className="account-section-link">
          <ShieldCheck className="icon" />
          Privacy policy{" "}
        </Link>
        <p className="info-ex">How we protect your data</p>
      </section>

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
    </main>
  );
}

export default Settings;