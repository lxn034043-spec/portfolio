import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../authContext";

function Navbar() {
  const { session, signOut } = useAuth();
  const navigate = useNavigate();

  function handleSignOut() {
    signOut();
    navigate("/signin", { replace: true });
  }

  return (
    <nav className="navbar">
      <div className="logo">
         LXN
      </div>

      <div className="nav-links">
        <Link to="/">Home</Link>
        <Link to="/about">About Me</Link>
        <Link to="/projects">Projects</Link>
        <Link to="/services">Services</Link>
        <Link to="/references">References</Link>
        <Link to="/contact">Contact Me</Link>
        {session ? (
          <>
            <Link to="/admin">Admin Dashboard</Link>
            <button type="button" className="nav-signout" onClick={handleSignOut}>Sign Out</button>
          </>
        ) : (
          <>
            <Link to="/signin">Sign In</Link>
            <Link to="/signup">Sign Up</Link>
          </>
        )}
      </div>
    </nav>
  );
}

export default Navbar;