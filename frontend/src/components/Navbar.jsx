import { Link } from "react-router-dom";

function Navbar() {
  return (
    <nav className="navbar">

      <div className="logo">
        FitTrack
      </div>

      <ul className="nav-links">

        <li><Link to="/">Home</Link></li>

        <li><Link to="/dashboard">Dashboard</Link></li>

        <li><Link to="/workout">Workout</Link></li>

        <li><Link to="/profile">Profile</Link></li>

      </ul>

      <div className="nav-buttons">

        <Link to="/login">
          <button>Login</button>
        </Link>

      </div>

    </nav>
  );
}

export default Navbar;