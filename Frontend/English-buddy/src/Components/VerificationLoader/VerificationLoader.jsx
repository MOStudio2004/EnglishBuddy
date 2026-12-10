
import { Lottie } from "lottie-react";
import animationData from "./Animation.json";
import "./VerificationLoader.css";

function VerificationLoader() {
  return (
    <div className="verification-loader">
      <Lottie
        src={animationData}
        autoplay
        loop
        style={{ width: 200, height: 200 }}
      />
    </div>
  );
}

export default VerificationLoader;
