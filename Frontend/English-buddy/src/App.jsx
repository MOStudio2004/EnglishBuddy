
import './App.css'

import Register from './Components/Login/Register'
import Login from './Components/Login/Login'
import Verify from './Components/OTP/verifyOtp'
import CEFR from './Components/CEFR/CEFR'
import {
  BrowserRouter,
  Routes,
  Route,
  useLocation
} from "react-router";

import { AnimatePresence } from "motion/react";
import { useState, useEffect } from 'react';

import Home from './Components/Home/Home'
import Protect from './Components/Protected Routes/protected'
import Motion from './Components/motion/motion'
import Settings from './Components/Settings/Settings';
import Personal from './Components/Settings/personalInfo'
import PasswordChange from "./Components/Settings/passwordChange"
import { ThemeContext } from "../context/ThemeContext";
import Core from "./Components/CEFR/core";
import CoreTest from "./Components/CEFR/CoreTest/components/coreQuestionExam";
import Speaking from "./Components/CEFR/speaking";

import Writing from"./Components/CEFR/writing";


import CoreReport from "./Components/CEFR/core-report";

function AnimatedRoutes() {

  const location = useLocation();

  const [isDarkMode, setIsDarkMode] = useState(false);

  useEffect(() => {
    document.body.classList.toggle("dark", isDarkMode);
  }, [isDarkMode]);

  return (

    <ThemeContext.Provider value={{ isDarkMode, setIsDarkMode }}>

      <AnimatePresence mode="wait">

        <Routes
          location={location}
          key={location.pathname}
        >

          <Route path="/" element={
            <Motion>
              <Login />
            </Motion>
          } />

          <Route path="/login" element={
            <Motion>
              <Login />
            </Motion>
          } />

          <Route path="/Register" element={
            <Motion>
              <Register />
            </Motion>
          } />

          <Route path="/Verify-email" element={
            <Motion>
            <Verify />
            </Motion>
          } />

          <Route element={<Protect />}>

            <Route path="/Home" element={
              <Motion>
                <Home />
              </Motion>
            } />
           

           <Route path="/Settings" element={
            <Motion>
              <Settings />
            </Motion>
           }/>

           <Route path='/personal-information' element={
            <Motion>
              <Personal />
            </Motion>
           }/>
            <Route path='/Change-password' element={
            <Motion>
              <PasswordChange />
            </Motion>
           }/>
             


           <Route path='/CEFR' element={
            <Motion>
              <CEFR />
            </Motion>
           }/>
            

            <Route path='/CEFR/core-test' element={
              <Motion>
                <Core />
              </Motion>
            }/>
            <Route path='/CEFR/speaking-test' element={
              <Motion>
                <Speaking />
              </Motion>
            }/>    
            <Route path='/CEFR/writing-test' element={
              <Motion>
                <Writing />
              </Motion>
            }/>   

            <Route path='/CEFR/core-test/Test' element={
              <Motion>
                <CoreTest />
              </Motion>
              
            }/>

            <Route path='/CEFR/core-test/report' element={
              <Motion>
                <CoreReport />
              </Motion>
              
            }/>                       
          </Route>

           

        </Routes>

      </AnimatePresence>

    </ThemeContext.Provider>
  );
}


function App() {

  return (
    <BrowserRouter>
      <AnimatedRoutes />
    </BrowserRouter>
  );

}

export default App
