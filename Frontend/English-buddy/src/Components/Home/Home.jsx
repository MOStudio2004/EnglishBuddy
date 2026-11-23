import { useOutletContext } from "react-router";
import { Link } from "react-router";
import { useContext } from "react";
import { ThemeContext } from "../../../context/ThemeContext";
import "./Home.css"
import Logo from '../../assets/home-logo.png'
function Home() {
  const { user } = useOutletContext();
    const { isDarkMode, setIsDarkMode } = useContext(ThemeContext);

  return (
    <>
           <aside className="side-bar">
        <Link to="/" className="side-bar-link active" ><i className="fa-solid fa-home"></i>Home</Link>
        <Link to="/search" className="side-bar-link"><i className="fa-solid fa-search"></i> Search</Link>
        <Link to="reels" className="side-bar-link"><i className="fa-solid fa-video"></i> Reels</Link>
        <Link to="/chats" className="side-bar-link" ><i className="fa-solid fa-message"></i> Chat</Link>
        <Link to="/notifications" className="side-bar-link "><i className="fa-solid fa-bell" /> Notifications</Link>
        <Link to="/tasks" className="side-bar-link"> <i className="fa-solid fa-tasks"></i> Tasks</Link>
        <Link to="/profile" className="side-bar-link"><i className="fa-solid fa-user"></i> Profile</Link>
         <Link to="/settings" className="side-bar-link"><i className="fa-solid fa-gear"></i>Settings</Link>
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
<main className="Home">
    <img className="logo-mobile" src={Logo} alt="logo" />
    <h1 className="home-title">Welcome Back, {user.full_name}!</h1>
    <p className="cheering-para">Keep going! you're doing great.</p>

    <div className="info-cards">
        <div className="level">
         <p className="level-heading">Level</p>
         <p className="cefr-level">B2</p>
        </div>
        <div className="streak">
         <p className="level-heading">Streak</p>
         <p className="cefr-level">7 Days</p>
        </div>
        <div className="goal">
         <p className="level-heading">Goal</p>
         <p className="cefr-level">4/5 Hours</p>
        </div>
        <div className="time">
         <p className="level-heading">Total Time</p>
         <p className="cefr-level">28 Hours</p>
        </div>
    </div>

    <div className="continue-card">
        <div className="continue-learning">
            <p className="continue">Continue Learning</p>
            <p className="info">Your Learning Path</p>
            <p className="level-cefr">B2 Upper intermediate</p>
            <p className="module">Current Module</p>
            <p className="lesson">Advanced Grammar</p>
            <button className="continue-btn" type="button">Continue Learning</button>
        </div>
    </div>

<section className="daily-practice">

  <div className="practice-header">
    <h2 className="quick-title">⚡ Daily Practice</h2>
    <a href="/practice">See all →</a>
  </div>

  <div className="quick-access">

    <div className="practice-card">
      <div className="practice-icon speaking-icon">🎙️</div>

      <div className="practice-info">
        <h3>Speaking Practice</h3>
        <p>Improve your pronunciation and fluency with AI.</p>
        <button>Start Practice →</button>
      </div>
    </div>

    <div className="practice-card">
      <div className="practice-icon vocabulary-icon">📖</div>

      <div className="practice-info">
        <h3>Vocabulary Review</h3>
        <p>Learn and review new words with smart drills.</p>
        <button>Start Review →</button>
      </div>
    </div>

    <div className="practice-card">
      <div className="practice-icon writing-icon">✍️</div>

      <div className="practice-info">
        <h3>AI Writing Assistant</h3>
        <p>Get help with your writing and improve your skills.</p>
        <button>Start Writing →</button>
      </div>
    </div>

  </div>

</section>

</main>
      <div className="Nav-bar-mobile">

            <nav className="nav-bar" aria-label="Main navigation">
          <Link to="/" className="nav-link-mobile active" aria-label="Home">
            <i className="fa-solid fa-home"></i>
          </Link>
          <Link to="/search" className="nav-link-mobile" aria-label="Search">
            <i className="fa-solid fa-search"></i>
          </Link>
          <Link to="/reels" className="nav-link-mobile" aria-label="Reels">
            <i className="fa-solid fa-video"></i>
          </Link>
          <Link to="/settings"  className="nav-link-mobile" aria-label="Settings">
            <i className="fa-solid fa-gear"></i>
          </Link>
          <Link to="/tasks" className="nav-link-mobile" >
            <i className="fa-solid fa-tasks"></i>
          </Link>
          <Link to="/profile" className="nav-link-mobile" >
            <i className="fa-solid fa-user"></i>
          </Link>
        </nav>
      </div>
    </>
  );
  
}

export default Home;