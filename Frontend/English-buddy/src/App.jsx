
import './App.css'
import Register from './Components/Login/Register'
import Login from './Components/Login/Login'
import { BrowserRouter, Routes, Route } from "react-router";
function App() {


  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/register" element={<Register />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
