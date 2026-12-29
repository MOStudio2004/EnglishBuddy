import Logo from "../../assets/home-logo.png";
import LogoTwo from "../../assets/home-logo-white.png";
import { ThemeContext } from "../../../context/ThemeContext";
import { Link } from "react-router";
import { useContext } from "react";
import bookL from "../../assets/bookD.svg";
import "./coreReport.css";
import CefrBanner from "./CefrBanner";
import useCoreReport from "../../hooks/useCoreReport";
import PreA1 from "../../assets/PreA1.png";
import A1 from "../../assets/A1.png";
import A1Plus from "../../assets/A1+.png";
import A2 from "../../assets/A2.png";
import A2Plus from "../../assets/A2+.png";
import B1 from "../../assets/B1.png";
import B1Plus from "../../assets/B1+.png";
import B2 from "../../assets/B2.png";
import B2Plus from "../../assets/B2+.png";
import C1 from "../../assets/C1.png";
import C1Plus from "../../assets/C1+.png";
import C2 from "../../assets/C2.png";
import Grammar from "../../assets/grammar.svg";
import vocab from "../../assets/vocab.svg";
import reading from "../../assets/reading.svg";
import listening from "../../assets/listening.svg";
function CoreReport() {
  const {
    finalGrade,
    score,
    grammarScore,
    readingScore,
    vocScore,
    listeningScore,
  } = useCoreReport();
  const { isDarkMode, setIsDarkMode } = useContext(ThemeContext);
  return (
    <>
      <aside className="side-bar home-sidebar">
        <img
          className="sidebar-home-logo"
          src={isDarkMode ? LogoTwo : Logo}
          alt="EnglishBuddy"
        />
        <Link to="/" className="side-bar-link">
          <i className="fa-solid fa-home" />
          Home
        </Link>
        <Link to="/CEFR" className="side-bar-link">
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
        <Link to="/Settings" className="side-bar-link">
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

      <main className="core-report-page">
        <div className="back-home-btn-container">
          <Link className="back-home-btn" to="/Home">
<span className="label">Back Home</span>
<span className="arrow">←</span>
          </Link>
        </div>

        <div className="core-test-report-heading">
          <img className="book" src={bookL} alt="Report Icon" />
          <div className="heading-text">
            <h1>Core Test Report</h1>
            <p>Here is your performance overview and estimated CEFR level.</p>
          </div>
        </div>

        <CefrBanner
          level={finalGrade}
          score={score}
          maxScore={600}
          mascotSrc={
            finalGrade === "Pre-A1"
              ? PreA1
              : finalGrade === "A1"
                ? A1
                : finalGrade === "A1+"
                  ? A1Plus
                  : finalGrade === "A2"
                    ? A2
                    : finalGrade === "A2+"
                      ? A2Plus
                      : finalGrade === "B1"
                        ? B1
                        : finalGrade === "B1+"
                          ? B1Plus
                          : finalGrade === "B2"
                            ? B2
                            : finalGrade === "B2+"
                              ? B2Plus
                              : finalGrade === "C1"
                                ? C1
                                : finalGrade === "C1+"
                                  ? C1Plus
                                  : finalGrade === "C2"
                                    ? C2
                                    : PreA1
          }
        />

        <h1 className="skills-br">Skills Breakdown</h1>

        <div className="skills-breakdown">
          {/* Grammar */}
          <div className="skill-card">
            <div className="skill-header">
              <img className="skill-img" src={Grammar} alt="grammar-logo" />
              <div className="skill-info">
                <p className="skill-title">Grammar</p>
                <span className="skill-score">
                  <strong>{grammarScore}</strong> / 600
                </span>
              </div>
            </div>
            <div className="skill-progress-track">
              <div
                className="skill-progress-fill"
                style={{
                  width: `${grammarScore}%`,
                  backgroundColor: "#6d28d9",
                }}
              />
            </div>
          </div>

          {/* Vocabulary */}
          <div className="skill-card">
            <div className="skill-header">
              <img className="skill-img" src={vocab} alt="voc-logo" />
              <div className="skill-info">
                <p className="skill-title">Vocabulary</p>
                <span className="skill-score">
                  <strong>{vocScore}</strong> / 600
                </span>
              </div>
            </div>
            <div className="skill-progress-track">
              <div
                className="skill-progress-fill"
                style={{ width: `${vocScore}%`, backgroundColor: "#16a34a" }}
              />
            </div>
          </div>

          {/* Reading */}
          <div className="skill-card">
            <div className="skill-header">
              <img className="skill-img" src={reading} alt="reading-logo" />
              <div className="skill-info">
                <p className="skill-title">Reading</p>
                <span className="skill-score">
                  <strong>{readingScore}</strong> / 600
                </span>
              </div>
            </div>
            <div className="skill-progress-track">
              <div
                className="skill-progress-fill"
                style={{
                  width: `${readingScore}%`,
                  backgroundColor: "#ea580c",
                }}
              />
            </div>
          </div>

          {/* Listening */}
          <div className="skill-card">
            <div className="skill-header">
              <img className="skill-img" src={listening} alt="listening-logo" />
              <div className="skill-info">
                <p className="skill-title">Listening</p>
                <span className="skill-score">
                  <strong>{listeningScore}</strong> / 600
                </span>
              </div>
            </div>
            <div className="skill-progress-track">
              <div
                className="skill-progress-fill"
                style={{
                  width: `${listeningScore}%`,
                  backgroundColor: "#0891b2",
                }}
              />
            </div>
          </div>
        </div>
        <div className="evaluation-next-step">
          <div className="evaluation">
            <h2>
              <i class="fa-regular fa-lightbulb"></i>Our Evaluation
            </h2>
            <p>
              {finalGrade === "Pre-A1"
                ? "You are at the Pre-A1 level, which means you are just beginning your English journey and recognizing basic words and phrases. Keep practicing daily to build your foundation!"
                : finalGrade === "A1"
                  ? "You are at the A1 level, which means you can understand and use simple, everyday expressions and introduce yourself. Consistent practice will help you gain more confidence!"
                  : finalGrade === "A1+"
                    ? "You are at the A1+ level, which means you can handle very simple conversations and ask or answer basic personal questions. You are making steady progress toward A2!"
                    : finalGrade === "A2"
                      ? "You are at the A2 level, which means you can understand and use common phrases and expressions in everyday situations. With more practice, you can reach the next level!"
                      : finalGrade === "A2+"
                        ? "You are at the A2+ level, which means you can communicate comfortably about familiar topics and daily routines. A bit more focus on grammar and vocabulary will take you to B1!"
                        : finalGrade === "B1"
                          ? "You are at the B1 level, which means you can handle most travel, work, and everyday situations independently. Keep expanding your vocabulary to speak with greater fluency!"
                          : finalGrade === "B1+"
                            ? "You are at the B1+ level, which means you can express opinions, describe experiences, and follow detailed discussions clearly. You are well on your way to becoming an upper-intermediate speaker!"
                            : finalGrade === "B2"
                              ? "You are at the B2 level, which means you can communicate fluently on complex topics and understand the main ideas of demanding texts. Keep refining your accuracy and style!"
                              : finalGrade === "B2+"
                                ? "You are at the B2+ level, which means you interact naturally with native speakers and express nuanced ideas with ease. You are very close to reaching advanced proficiency!"
                                : finalGrade === "C1"
                                  ? "You are at the C1 level, which means you use English flexibly and effectively for academic, social, and professional purposes. Focus on subtle nuances to achieve mastery!"
                                  : finalGrade === "C1+"
                                    ? "You are at the C1+ level, which means you express yourself with high precision, fluency, and a near-native command of idioms and tone. Just one final step to full mastery!"
                                    : finalGrade === "C2"
                                      ? "You are at the C2 level, which means you have complete command of the English language and can understand virtually everything with ease. Congratulations on achieving mastery!"
                                      : "Nothing to show"}
            </p>
          </div>

<div className="next-step">
            <h2>
              {" "}
              <i class="fa-solid fa-trophy"></i>Next Steps
            </h2>
            <p>
              {finalGrade === "Pre-A1"
                ? "Start with the English alphabet, numbers, and 100 essential everyday words."
                : finalGrade === "A1"
                  ? "Practice basic sentence structures (present simple, pronouns) and daily greetings."
                  : finalGrade === "A1+"
                    ? "Build simple conversations about yourself, your family, and your daily routine."
                    : finalGrade === "A2"
                      ? "Focus on past and future tenses while expanding your vocabulary for shopping and travel."
                      : finalGrade === "A2+"
                        ? "Practice describing past experiences and expressing simple opinions using linking words."
                        : finalGrade === "B1"
                          ? "Work on conditionals, modal verbs, and holding longer conversations on familiar topics."
                          : finalGrade === "B1+"
                            ? "Read short articles and practice summarizing main ideas and arguments clearly."
                            : finalGrade === "B2"
                              ? "Refine complex grammar structures and practice writing structured essays and emails."
                              : finalGrade === "B2+"
                                ? "Engage with native-level podcasts and discussions to improve natural phrasing and speed."
                                : finalGrade === "C1"
                                  ? "Focus on subtle nuances, advanced idioms, and formal versus informal tone."
                                  : finalGrade === "C1+"
                                    ? "Polish academic or professional writing and practice presenting complex topics effortlessly."
                                    : finalGrade === "C2"
                                      ? "Maintain your fluency by reading literature, debating specialized topics, or mentoring learners."
                                      : "Take the test to get your personalized study steps."}
            </p>
            <p>
              {score < 200
                ? "Aim to reach 250 / 600 by practicing 15–20 minutes of vocabulary and listening every day."
                : score < 400
                  ? "Aim to reach 450 / 600 by combining daily reading with short grammar and speaking drills."
                  : score < 540
                    ? "Aim to reach 550+ / 600 by reviewing your weakest skill and practicing timed exercises."
                    : score <= 600
                      ? "You are in the top tier! Challenge yourself with advanced real-world content to stay sharp."
                      : ""}
            </p>
            <p>
              {grammarScore <= vocScore &&
              grammarScore <= readingScore &&
              grammarScore <= listeningScore
                ? "Priority skill: Focus on Grammar exercises first to boost your overall score quickly."
                : vocScore <= grammarScore &&
                    vocScore <= readingScore &&
                    vocScore <= listeningScore
                  ? "Priority skill: Expand your Vocabulary with flashcards and daily word reviews."
                  : readingScore <= grammarScore &&
                      readingScore <= vocScore &&
                      readingScore <= listeningScore
                    ? "Priority skill: Practice Reading short passages daily to improve speed and comprehension."
                    : "Priority skill: Dedicate extra time to Listening practice with short audios and transcripts."}
            </p>
          </div>
        </div>
        <div className="retest">
                    <Link className="back-test-btn" to="/CEFR/core-test/Test"><span className="label">Take the Test Again</span>
<span className="arrow">⟳</span></Link>
        </div>

      </main>

      <div className="Nav-bar-mobile">
        <nav className="nav-bar" aria-label="Main navigation">
          <Link to="/Home" className="nav-link-mobile active" aria-label="Home">
            <i className="fa-solid fa-home" />
          </Link>
          <Link to="/CEFR" className="nav-link-mobile " aria-label="Search">
            <i className="fa-solid fa-book" />
          </Link>
          <Link to="/reels" className="nav-link-mobile" aria-label="Reels">
            <i className="fa-solid fa-video" />
          </Link>
          <Link
            to="/settings"
            className="nav-link-mobile"
            aria-label="Settings"
          >
            <i className="fa-solid fa-gear" />
          </Link>
          <Link to="/tasks" className="nav-link-mobile" aria-label="Tasks">
            <i className="fa-solid fa-tasks" />
          </Link>
          <Link to="/profile" className="nav-link-mobile" aria-label="Profile">
            <i className="fa-solid fa-user" />
          </Link>
        </nav>
      </div>
    </>
  );
}

export default CoreReport;
