import { Routes, Route } from "react-router-dom";

import Header from "./website/components/header";

import Home from "./website/pages/home";
import Courses from "./website/pages/courses";
import About from "./website/pages/about";
import Feature from "./website/pages/feature";
import Contact from "./website/pages/contact";

function App() {
  return (
    <>

      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/courses" element={<Courses />} />
        <Route path="/about" element={<About />} />
        <Route path="/features" element={<Feature />} />
        <Route path="/contact" element={<Contact />} />
      </Routes>
    </>
  );
}

export default App;