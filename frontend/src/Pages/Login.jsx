import { Link } from "react-router-dom";

function Login() {
  return (
    <div className="auth-container">

      <div className="auth-box">

        <h1>Welcome Back</h1>

        <input type="email" placeholder="Email Address" />

        <input type="password" placeholder="Password" />

        <button>Login</button>

        <p>
          Don't have an account?
          <Link to="/signup"> Signup</Link>
        </p>

      </div>

    </div>
  );
}

export default Login;