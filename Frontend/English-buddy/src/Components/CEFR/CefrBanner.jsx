import { CEFR_LEVELS } from "./cefrLevels";
import "./CefrBanner.css";

export default function CefrBanner({
  level = "A2",
  score = 320,
  maxScore = 600,
  mascotSrc, 
}) {
  const theme = CEFR_LEVELS[level] || CEFR_LEVELS["A2"];
  const percentage = Math.round((score / maxScore) * 100);

  return (
    <div
      className="cefr-banner"

    >

      <div className="cefr-mascot">
        {mascotSrc && <img src={mascotSrc} alt="Buddy Mascot" />}
      </div>


      <div className="cefr-level-card">
        <span className="cefr-label">Estimated CEFR Level</span>
        <h2 className="cefr-level-text" >
          {level}
        </h2>
        <span
          className="cefr-badge"
         
        >
          ⭐ {theme.badge}
        </span>
      </div>

    
      <div className="cefr-divider" />

  
      <div className="cefr-score-section">
        <span className="cefr-label">Your Core Score</span>
        <div className="cefr-score-numbers">
          <span className="score-main">{score}</span>
          <span className="score-max"> / {maxScore}</span>
        </div>

        <div className="cefr-progress-wrapper">
          <div className="cefr-progress-track">
            <div
              className="cefr-progress-fill"
              style={{
                width: `${percentage}%`,
                backgroundColor: theme.primaryColor,
              }}
            />
          </div>
          <span className="cefr-percentage">{percentage}%</span>
        </div>

        <p className="cefr-message">{theme.message}</p>
      </div>
    </div>
  );
}