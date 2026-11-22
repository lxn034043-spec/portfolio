import { BrowserRouter, Routes, Route } from "react-router-dom";
import Navbar from "./components/Navbar";
import Home from "./pages/Home";
import About from "./pages/About";
import Projects from "./pages/Projects";
import Services from "./pages/Services";
import References from "./pages/References";
import Contact from "./pages/Contact";
import AdminDashboard from "./pages/AdminDashboard";
import ManageProjects from "./pages/ManageProjects";
import ManageServices from "./pages/ManageServices";
import ManageReferences from "./pages/ManageReferences";
import ManageUsers from "./pages/ManageUsers";
import "./App.css";

function App() {
  return (
    <BrowserRouter>
      <Navbar />

      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/about" element={<About />} />
        <Route path="/projects" element={<Projects />} />
        <Route path="/services" element={<Services />} />
        <Route path="/references" element={<References />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/admin" element={<AdminDashboard />} />
        <Route path="/admin/projects" element={<ManageProjects />} />
        <Route path="/admin/services" element={<ManageServices />} />
        <Route path="/admin/references" element={<ManageReferences />} />
        <Route path="/admin/users" element={<ManageUsers />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;