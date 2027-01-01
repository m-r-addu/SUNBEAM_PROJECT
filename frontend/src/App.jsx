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
import AdminCourses from "./application/admin/pages/courses/courses";
import AdminModules from "./application/admin/pages/modules/modules";
import AdminStaff from "./application/admin/pages/staff/staff";
import AdminDailySchedule from "./application/admin/pages/dailySchedule/dailySchedule";
import AdminWeeklySchedule from "./application/admin/pages/weeklySchedule/weeklySchedule";
import AdminTeachingLog from "./application/admin/pages/teachingLogs/teachingLogs";
import AdminSettings from "./application/admin/pages/settings/settings";
import StaffDashbaord from "./application/staff/pages/dashboard/dashboard";
import StaffSchedule from "./application/staff/pages/schedule/schedule";
import StaffTeachingLogs from "./application/staff/pages/teachinglogs/teachingLogs";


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
        <Route path="/app/admin/modules" element={<AdminModules />}/>
        <Route path="/app/admin/staff" element={<AdminStaff />}/>
        <Route path="/app/admin/daily-schedule" element={<AdminDailySchedule />}/>
        <Route path="/app/admin/weekly-schedule" element={<AdminWeeklySchedule />}/>
        <Route path="/app/admin/teaching-logs" element={<AdminTeachingLog />}/>
        <Route path="/app/admin/settings" element={<AdminSettings />}/>
        <Route path="/app/staff/dashboard" element={<StaffDashbaord />}/>
        <Route path="/app/staff/schedules" element={<StaffSchedule />}/>
        <Route path="/app/staff/teaching-logs" element={<StaffTeachingLogs />}/>


      </Routes>
    </>
  );
}

export default App;