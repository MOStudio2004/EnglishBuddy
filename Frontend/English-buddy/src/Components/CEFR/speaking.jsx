import "./core.css";
import { Link } from "react-router";
function Speaking (){
return(
    <main className="info-page">
        <Link to="/CEFR" className="cancel-btn"><i className="fa-solid fa-x"></i></Link>
        <h1 className="about">About the test</h1>
     <div className="info-test">
        <p className="info-para">A 10-20 minute speaking test</p>
        <ol className="list">
         <li>Not decided Yet</li>
         <li>Not decided Yet</li>
         <li>Not decided Yet</li>
         <li>Not decided Yet</li>
        </ol>
       <Link className="start-btn-info" to="/CEFR/speaking-test/Test">Start the Test</Link>
     </div>
    </main>
)
}

export default Speaking;