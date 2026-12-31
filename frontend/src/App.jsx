import { Routes, Route } from "react-router-dom";

import Header from "./website/components/header/header";

import Home from "./website/pages/home/home";
import Courses from "./website/pages/courses/courses";
import About from "./website/pages/about/about";
import Feature from "./website/pages/feature/feature";
import Contact from "./website/pages/contact/contact";
import Login from "./website/pages/login/login";
import AppController from "./application/appcontroller";
import AdminDashboard from "./application/admin/pages/dashboard/dashboard";
import AdminCourses from "./application/admin/pages/courses/courses"

function App() {
  return (
    <>
      <Routes>

        {/* website routes */}
        <Route path="/" element={<Home />} />
        <Route path="/header" element={<Header />} />
        <Route path="/courses" element={<Courses />} />
        <Route path="/about" element={<About />} />
        <Route path="/features" element={<Feature />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/login" element={<Login />} />



        {/* applicatoin routes */}

        <Route path="/app" element={<AppController />} />
        <Route path="/app/admin/dashboard" element={<AdminDashboard />}/>
        <Route path="/app/admin/courses" element={<AdminCourses />}/>
      </Routes>
    </>
  );
}

export default App;