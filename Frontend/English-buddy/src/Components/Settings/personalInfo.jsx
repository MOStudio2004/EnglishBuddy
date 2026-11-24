import "./personalInfo.css";
import { Link } from "react-router";
import { useContext } from "react";
import { ThemeContext } from "../../../context/ThemeContext";
import Logo from "../../assets/home-logo.png";
import LogoTwo from "../../assets/home-logo-white.png";
import { useState } from "react";

function Personal (){

  const { isDarkMode, setIsDarkMode } = useContext(ThemeContext);
   const [name , setName] = useState("");
   const [newEmail , setNewemail] = useState("")

function handleCancelBtn(){
    setName("")
    setNewemail("")
}

    return(
        <>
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
        <Link to="/Settings" className="back-to-settings"><i className="fa-solid fa-gear" /> <span className="span-setting">Settings</span> / <span className="personal-span">Personal information</span></Link>

        <h1 className="personal-title">Personal Information</h1>
        <p className="personal-para">Update your personal details to keep your account information accurate and up to date.</p>

        <div className="change-box">
            <form>
                <label htmlFor="name">Name</label>
            <input value={name} onChange={(e) => setName(e.target.value)} className="name-change" type="text" id="name" name="name" />
            <label htmlFor="email">Email</label>
            <input value={newEmail} onChange={(e) => setNewemail(e.target.value)} className="email-change" type="email" id="email" name="email" />
            <button className="save-btn" type="submit">Save Changes</button>
            <button onClick={handleCancelBtn} className="discard-btn" type="button">Cancel</button>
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
    )
}



export default Personal;