import { useRef, useState } from "react";
import "./audio.css";
function formatTime(time) {
  if (!Number.isFinite(time) || time < 0) return "0:00";
  const mins = Math.floor(time / 60);
  const secs = Math.floor(time % 60);
  return `${mins}:${secs.toString().padStart(2, "0")}`;
}

export default function GlassAudioPlayer({ src, label = "Listening Audio" }) {
  const audioRef = useRef(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);


  const togglePlay = () => {
    const audio = audioRef.current;
    if (!audio) return;

    if (audio.paused) {
      audio.play().catch((err) => console.error("Playback failed:", err));
    } else {
      audio.pause();
    }
  };


  const skip = (seconds) => {
    const audio = audioRef.current;
    if (!audio) return;
    const maxTime = Number.isFinite(audio.duration) ? audio.duration : 0;
    audio.currentTime = Math.min(Math.max(audio.currentTime + seconds, 0), maxTime);
  };

  
  const handleSeek = (e) => {
    const audio = audioRef.current;
    const newTime = Number(e.target.value);
    if (!audio) return;
    audio.currentTime = newTime;
    setCurrentTime(newTime);
  };

  const progress = duration > 0 ? (currentTime / duration) * 100 : 0;

  return (
    <div className="audio-card">
      
      <audio
        ref={audioRef}
        src={src}
        preload="metadata"
        onLoadedMetadata={() => setDuration(audioRef.current?.duration || 0)}
        onTimeUpdate={() => setCurrentTime(audioRef.current?.currentTime || 0)}
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
        onEnded={() => {
          setIsPlaying(false);
          setCurrentTime(0);
          if (audioRef.current) audioRef.current.currentTime = 0;
        }}
      />

     
      <div className="audio-glass">
        <span className="audio-badge">{label}</span>

        <div className={`audio-icon-box ${isPlaying ? "playing" : ""}`}>
          <svg
            viewBox="0 0 16 16"
            className="audio-note"
            fill="currentColor"
            height="24"
            width="24"
          >
            <path d="M9 13c0 1.105-1.12 2-2.5 2S4 14.105 4 13s1.12-2 2.5-2 2.5.895 2.5 2z" />
            <path d="M9 3v10H8V3h1z" fillRule="evenodd" />
            <path d="M8 2.82a1 1 0 0 1 .804-.98l3-.6A1 1 0 0 1 13 2.22V4L8 5V2.82z" />
          </svg>
        </div>

        
        <div className="audio-progress-wrap">
          <span className="audio-time">{formatTime(currentTime)}</span>
          <input
            type="range"
            className="audio-range"
            min={0}
            max={duration || 0}
            step={0.1}
            value={currentTime}
            onChange={handleSeek}
            aria-label="Audio progress"
            style={{
              background: `linear-gradient(to right, #1dd195 ${progress}%, rgba(148,163,184,0.35) ${progress}%)`,
            }}
          />
          <span className="audio-time">{formatTime(duration)}</span>
        </div>

        
        <div className="audio-controls">
          <button
            type="button"
            className="audio-btn"
            onClick={() => skip(-5)}
            aria-label="Rewind 5 seconds"
            title="Back 5s"
          >
            <svg
              viewBox="0 0 16 16"
              fill="currentColor"
              height="16"
              width="16"
              style={{ transform: "rotate(180deg)" }}
            >
              <path d="M7.596 7.304a.802.802 0 0 1 0 1.392l-6.363 3.692C.713 12.69 0 12.345 0 11.692V4.308c0-.653.713-.998 1.233-.696l6.363 3.692Z" />
              <path d="M15.596 7.304a.802.802 0 0 1 0 1.392l-6.363 3.692C8.713 12.69 8 12.345 8 11.692V4.308c0-.653.713-.998 1.233-.696l6.363 3.692Z" />
            </svg>
          </button>

          <button
            type="button"
            className="audio-btn audio-btn-play"
            onClick={togglePlay}
            aria-label={isPlaying ? "Pause" : "Play"}
          >
            {isPlaying ? (
              <svg viewBox="0 0 16 16" fill="currentColor" height="20" width="20">
                <path d="M5.5 3.5A1.5 1.5 0 0 1 7 5v6a1.5 1.5 0 0 1-3 0V5a1.5 1.5 0 0 1 1.5-1.5zm5 0A1.5 1.5 0 0 1 12 5v6a1.5 1.5 0 0 1-3 0V5a1.5 1.5 0 0 1 1.5-1.5z" />
              </svg>
            ) : (
              <svg viewBox="0 0 16 16" fill="currentColor" height="20" width="20">
                <path d="m12.14 8.753-5.482 4.796c-.646.566-1.658.106-1.658-.753V3.204a1 1 0 0 1 1.659-.753l5.48 4.796a1 1 0 0 1 0 1.506z" />
              </svg>
            )}
          </button>

          <button
            type="button"
            className="audio-btn"
            onClick={() => skip(5)}
            aria-label="Forward 5 seconds"
            title="Forward 5s"
          >
            <svg viewBox="0 0 16 16" fill="currentColor" height="16" width="16">
              <path d="M7.596 7.304a.802.802 0 0 1 0 1.392l-6.363 3.692C.713 12.69 0 12.345 0 11.692V4.308c0-.653.713-.998 1.233-.696l6.363 3.692Z" />
              <path d="M15.596 7.304a.802.802 0 0 1 0 1.392l-6.363 3.692C8.713 12.69 8 12.345 8 11.692V4.308c0-.653.713-.998 1.233-.696l6.363 3.692Z" />
            </svg>
          </button>
        </div>
      </div>

      
      <div className="audio-orb audio-orb-one" aria-hidden="true" />
      <div className="audio-orb audio-orb-two" aria-hidden="true" />
    </div>
  );
}