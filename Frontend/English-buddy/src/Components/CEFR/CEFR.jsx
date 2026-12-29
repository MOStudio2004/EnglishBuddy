import { Link } from "react-router";
import Logo from "../../assets/home-logo.png";
import LogoTwo from "../../assets/home-logo-white.png";
import { useContext } from "react";
import { ThemeContext } from "../../../context/ThemeContext";
import greenLogo from "../../assets/Green Shield Badge.png";
import purpleLogo from "../../assets/Purple Shield Badge.png";
import blueLogo from "../../assets/logo.svg";
import useCoreReport from "../../hooks/useCoreReport";

import "./CEFR.css"
function CEFR () {
const { isDarkMode, setIsDarkMode } = useContext(ThemeContext);
const finalGrade = useCoreReport();
    return(
        <>
       <aside className="side-bar home-sidebar">
        <img className="sidebar-home-logo" src={isDarkMode ? LogoTwo : Logo} alt="EnglishBuddy" />
        <Link to="/Home" className="side-bar-link "><i className="fa-solid fa-home" />Home</Link>
        <Link to="/CEFR" className="side-bar-link active"><i className="fa-solid fa-book " />CEFR TEST</Link>
        <Link to="reels" className="side-bar-link"><i className="fa-solid fa-spell-check" />Grammer Lessons</Link>
        <Link to="/chats" className="side-bar-link"><i className="fa-solid fa-microphone" />Speaking Practice</Link>
        <Link to="/notifications" className="side-bar-link"><i className="fa-solid  fa-headphones" />Listening Practice</Link>
        <Link to="/profile" className="side-bar-link"><i className="fa-solid fa-pencil" />Writing Practice</Link>
        <Link to="/tasks" className="side-bar-link"><i className="fa-solid fa-book-open" />Flash Cards</Link>
        <Link to="/tasks" className="side-bar-link"><i className="fa-solid fa-tasks" />Tasks</Link>
        <Link to="/Settings" className="side-bar-link"><i className="fa-solid fa-gear" />Settings</Link>
        <div className="theme-toggle">
          <span>Dark Mode</span>
          <button type="button" className={`toggle-btn ${isDarkMode ? "on" : ""}`} onClick={() => setIsDarkMode(!isDarkMode)} aria-label="Toggle dark mode" aria-pressed={isDarkMode}>
            <span className="toggle-circle" />
          </button>
        </div>
      </aside>

          
         
        <main className="cefr-page min-h-screen flex flex-col items-center justify-center gap-6 p-6">
                     <div className=" title-container flex justify-center">
            <h1 className="cefr-title">Test Your English level</h1>
           </div>
<div className="core card w-full max-w-md rounded-2xl shadow-sm">
  <div className="card-row">
    <div className="logo-wrapper">
      <img className="logo-card" src={greenLogo} alt="logo" />
      <p className="score">{finalGrade.finalGrade ?? "--"}</p>
    </div>

    <div className="card-text">
      <p className="test-p core-test">Core Test</p>
      <p className="details">Grammar, Listening, Reading, Vocabulary</p>
    </div>
  </div>

  <div className="btn-container">
    <Link className="start-btn" to="/CEFR/core-test">Start The Test</Link>
  </div>
</div>
<div className="speaking card w-full max-w-md rounded-2xl shadow-sm">
  <div className="card-row">
    <div className="logo-wrapper">
      <img className="logo-card" src={purpleLogo} alt="logo" />
      <p className="score">--</p>
    </div>

    <div className="card-text">
      <p className="test-p speak-test">Core Test</p>
      <p className="details">Pronunciation, fluency and communication</p>
    </div>
  </div>

  <div className="btn-container">
    <Link className="start-btn" to="/CEFR/speaking-test">Start The Test</Link>
  </div>
</div>

<div className="writing card w-full max-w-md rounded-2xl shadow-sm">
  <div className="card-row">
    <div className="logo-wrapper">
      <img className="logo-card" src={blueLogo} alt="logo" />
      <p className="score">--</p>
    </div>

    <div className="card-text">
      <p className="test-p write-test">Core Test</p>
      <p className="details">Language, organisation and communication</p>
    </div>
  </div>

  <div className="btn-container">
    <Link className="start-btn" to="/CEFR/writing-test">Start The Test</Link>
  </div>
</div>

        </main>



        <div className="Nav-bar-mobile">
        <nav className="nav-bar" aria-label="Main navigation">
          <Link to="/Home" className="nav-link-mobile" aria-label="Home"><i className="fa-solid fa-home" /></Link>
          <Link to="/CEFR" className="nav-link-mobile active" aria-label="CEFR"><i className="fa-solid fa-book" /></Link>
          <Link to="/reels" className="nav-link-mobile" aria-label="Reels"><i className="fa-solid fa-video" /></Link>
          <Link to="/settings" className="nav-link-mobile" aria-label="Settings"><i className="fa-solid fa-gear" /></Link>
          <Link to="/tasks" className="nav-link-mobile" aria-label="Tasks"><i className="fa-solid fa-tasks" /></Link>
          <Link to="/profile" className="nav-link-mobile" aria-label="Profile"><i className="fa-solid fa-user" /></Link>
        </nav>
      </div>
        </>
    )
}


export default CEFR;