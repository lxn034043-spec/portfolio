import { lazy, Suspense, useEffect, useState } from "react";
import { BrowserRouter, Navigate, Outlet, Routes, Route, useLocation } from "react-router-dom";
import Navbar from "./components/Navbar";
import Home from "./pages/Home";
import About from "./pages/About";
import Projects from "./pages/Projects";
import Services from "./pages/Services";
import References from "./pages/References";
import Contact from "./pages/Contact";
import { AuthContext, useAuth } from "./authContext";
import { readSession, saveSession } from "./api";
import "./App.css";

const AuthForm = lazy(() => import("./pages/AuthForm"));
const AdminDashboard = lazy(() => import("./pages/AdminDashboard"));
const ManageProjects = lazy(() => import("./pages/ManageProjects"));
const ManageServices = lazy(() => import("./pages/ManageServices"));
const ManageReferences = lazy(() => import("./pages/ManageReferences"));
const ManageUsers = lazy(() => import("./pages/ManageUsers"));

function RequireAuth() {
  const { session } = useAuth();
  const { pathname } = useLocation();
  return session ? <Outlet /> : <Navigate to="/signin" replace state={{ from: pathname }} />;
}

function App() {
  const [session, setSession] = useState(readSession);

  function signIn(token, userId) {
    const payload = token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
    const { exp } = JSON.parse(atob(payload));
    const activeSession = { token, userId, expiresAt: exp * 1000 };
    saveSession(activeSession);
    setSession(activeSession);
  }

  function signOut() {
    saveSession(null);
    setSession(null);
  }

  useEffect(() => {
    window.addEventListener("portfolio:session-expired", signOut);
    const timer = session && setTimeout(signOut, Math.max(0, session.expiresAt - Date.now()));
    return () => {
      window.removeEventListener("portfolio:session-expired", signOut);
      clearTimeout(timer);
    };
  }, [session]);

  return (
    <AuthContext.Provider value={{ session, signIn, signOut }}>
      <BrowserRouter>
        <Navbar />

        <Suspense fallback={<main><p role="status">Loading page...</p></main>}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/about" element={<About />} />
            <Route path="/projects" element={<Projects />} />
            <Route path="/services" element={<Services />} />
            <Route path="/references" element={<References />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/signin" element={<AuthForm key="signin" />} />
            <Route path="/signup" element={<AuthForm key="signup" isSignUp />} />
            <Route element={<RequireAuth />}>
              <Route path="/admin" element={<AdminDashboard />} />
              <Route path="/admin/projects" element={<ManageProjects />} />
              <Route path="/admin/services" element={<ManageServices />} />
              <Route path="/admin/references" element={<ManageReferences />} />
              <Route path="/admin/users" element={<ManageUsers />} />
            </Route>
          </Routes>
        </Suspense>
      </BrowserRouter>
    </AuthContext.Provider>
  );
}

export default App;
