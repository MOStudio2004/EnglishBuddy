import { useOutletContext, Link } from "react-router";
import { useContext } from "react";
import useCoreReport from "../../hooks/useCoreReport";
import { ThemeContext } from "../../../context/ThemeContext";
import "./Home.css";
import Logo from "../../assets/home-logo.png";
import LogoTwo from "../../assets/home-logo-white.png";
import { useNavigate } from "react-router";

function Home() {
  const { user } = useOutletContext();
  const finalGrade = useCoreReport();
  const { isDarkMode, setIsDarkMode } = useContext(ThemeContext);
  const navigate = useNavigate();

async function handleLogout (){
 try{

const response = await fetch("http://localhost:5000/api/auth/logout" , {
  method:"POST",
  credentials: "include",
});
  if (!response.ok) {
      throw new Error("Error while logging out");
    }
        navigate("/", { replace: true });

 } catch (error) {
    console.error(error);
  }
}



  return (
    <>
      <aside className="side-bar home-sidebar">
        <img className="sidebar-home-logo" src={isDarkMode ? LogoTwo : Logo} alt="EnglishBuddy" />
        <Link to="/" className="side-bar-link active"><i className="fa-solid fa-home" />Home</Link>
        <Link to="/CEFR" className="side-bar-link"><i className="fa-solid fa-book" />CEFR TEST</Link>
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
      <main className="Home">
        <img className="logo-mobile" src={isDarkMode ? LogoTwo : Logo} alt="EnglishBuddy" />
        <h1 className="home-title">Welcome Back, {user.full_name}!</h1>
        <p className="cheering-para">Keep going! you're doing great.</p>
        <div className="log-out-container">
          <button onClick={handleLogout} className="log-out-btn">
          Log Out
        </button>
        </div>
        <div className="info-cards">
          <div className="level"><i className="fa-solid fa-trophy stat-icon" aria-hidden="true" /><div><p className="level-heading">Core</p><p className="cefr-level">{finalGrade.finalGrade ?? "--"}</p></div></div>
          <div className="streak"><i className="fa-solid fa-microphone stat-icon" aria-hidden="true" /><div><p className="level-heading">Speaking</p><p className="cefr-level">C1</p></div></div>
                    <div className="time"><i className="fa-solid fa-pencil stat-icon" aria-hidden="true" /><div><p className="level-heading">Writing</p><p className="cefr-level">C2</p></div></div>

          <div className="goal"><i className="fa-solid fa-bullseye stat-icon" aria-hidden="true" /><div><p className="level-heading">Goal</p><p className="cefr-level">C2</p></div></div>
        </div>
        <div className="learning-row">
          <div className="continue-card">
            <div className="continue-learning">
              <p className="continue">Continue Learning</p>
              <span className="level-badge" aria-hidden="true">B2</span>
              <div className="learning-details">
                <p className="info">Your Learning Path</p>
                <p className="level-cefr">B2 Upper intermediate</p>
                <p className="module">Current Module</p>
                <p className="lesson">Advanced Grammar</p>
              </div>
              <div className="learning-progress"><div><span /></div><strong>65%</strong></div>
              <button className="continue-btn" type="button">Continue Learning <i className="fa-solid fa-arrow-right" aria-hidden="true" /></button>
            </div>
          </div>
          <aside className="learning-tip">
            <h2><i className="fa-solid fa-wand-magic-sparkles" aria-hidden="true" /> Learning Tip</h2>
            <p>Try focusing more on complex sentence structures. Practice using relative clauses and conditional sentences.</p>
            <i className="fa-regular fa-lightbulb tip-icon" aria-hidden="true" />
          </aside>
        </div>
        <section className="daily-practice">
          <div className="practice-header"><h2 className="quick-title"><i className="fa-solid fa-bolt" aria-hidden="true" /> Daily Practice</h2><a href="/practice">See all →</a></div>
          <div className="quick-access">
            <div className="practice-card">
              <div className="practice-icon speaking-icon"><i className="fa-solid fa-microphone" aria-hidden="true" /></div>
              <div className="practice-info"><h3>Speaking Practice</h3><p>Improve your pronunciation and fluency with AI.</p><button>Start Practice →</button></div>
            </div>
            <div className="practice-card">
              <div className="practice-icon vocabulary-icon"><i className="fa-solid fa-book-open" aria-hidden="true" /></div>
              <div className="practice-info"><h3>Vocabulary Review</h3><p>Learn and review new words with smart drills.</p><button>Start Review →</button></div>
            </div>
            <div className="practice-card">
              <div className="practice-icon writing-icon"><i className="fa-solid fa-pen" aria-hidden="true" /></div>
              <div className="practice-info"><h3>AI Writing Assistant</h3><p>Get help with your writing and improve your skills.</p><button>Start Writing →</button></div>
            </div>
          </div>
        </section>
        <section className="skills-section">
          <h2><i className="fa-solid fa-chart-simple" aria-hidden="true" /> Skills Overview</h2>
          <div className="skills-card">
            {[["book-open", "Reading", 85], ["pen", "Writing", 72], ["headphones", "Listening", 88], ["microphone", "Speaking", 80]].map(([icon, name, value]) => (
              <div className="skill-row" key={name}><i className={`fa-solid fa-${icon}`} aria-hidden="true" /><span>{name}</span><div className="skill-track" role="progressbar" aria-label={name} aria-valuenow={value} aria-valuemin="0" aria-valuemax="100"><span style={{ width: `${value}%` }} /></div><strong>{value}%</strong></div>
            ))}
          </div>
          <aside className="progress-note"><h2>You're on the right track!</h2><p>Keep practicing daily to reach C1 and beyond.</p></aside>
        </section>
      </main>
      <div className="Nav-bar-mobile">
        <nav className="nav-bar" aria-label="Main navigation">
          <Link to="/Home" className="nav-link-mobile" aria-label="Home"><i className="fa-solid fa-home" /></Link>
          <Link to="/CEFR" className="nav-link-mobile " aria-label="Search"><i className="fa-solid fa-book" /></Link>
          <Link to="/reels" className="nav-link-mobile" aria-label="Reels"><i className="fa-solid fa-video" /></Link>
          <Link to="/settings" className="nav-link-mobile" aria-label="Settings"><i className="fa-solid fa-gear" /></Link>
          <Link to="/tasks" className="nav-link-mobile" aria-label="Tasks"><i className="fa-solid fa-tasks" /></Link>
          <Link to="/profile" className="nav-link-mobile" aria-label="Profile"><i className="fa-solid fa-user" /></Link>
        </nav>
      </div>
    </>
  );
}

export default Home;
