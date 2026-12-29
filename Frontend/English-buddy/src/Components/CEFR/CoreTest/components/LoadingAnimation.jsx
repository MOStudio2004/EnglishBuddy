import { Lottie } from "lottie-react";
import loadingAnimation from "../../../../assets/buddy loading.json";
import "./animation.css"
function LoadingAnimation({ message = "Preparing your test..." }) {
  return (
    <div className="loading-screen">
      <Lottie
        src={loadingAnimation}
        autoplay
        loop
        style={{
          width: 280,
          height: 280,
          maxWidth: "75vw",
          maxHeight: "75vw",
        }}
      />
      {message && <p className="loading-text">{message}</p>}
    </div>
  );
}

export default LoadingAnimation;