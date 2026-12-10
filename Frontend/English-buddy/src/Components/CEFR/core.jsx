import "./core.css";
import { Link } from "react-router";


function Core (){
return(
    <main className="info-page">
        <Link to="/CEFR" className="cancel-btn"><i className="fa-solid fa-x"></i></Link>
        <h1 className="about">About the test</h1>
     <div className="info-test">
        <p className="info-para">A 20-30 minute test of the follwing skills</p>
        <ol className="list">
         <li>Grammar</li>
         <li>Vocabulary</li>
         <li>Reading</li>
         <li>Listening</li>
        </ol>
       <Link className="start-btn-info" to="/CEFR/core-test/Test">Start the Test</Link>
     </div>
    </main>
)
}

export default Core;