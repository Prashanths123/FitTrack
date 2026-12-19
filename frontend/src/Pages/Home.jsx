import { Link } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

function Home() {
  return (
    <>
      <Navbar />

      <section className="hero">
        <div className="hero-content">

          <h1>TRAIN HARDER.</h1>
          <h1>LIVE BETTER.</h1>

          <p>
            FitTrack helps you track workouts, monitor your BMI,
            and stay consistent on your fitness journey.
          </p>

          <div className="buttons">
            <Link to="/signup">
              <button>Get Started</button>
            </Link>

            <Link to="/login">
              <button>Login</button>
            </Link>
          </div>

        </div>
      </section>

      <section className="features">

        <h2>Why Choose FitTrack?</h2>

        <div className="cards">

          <div className="card">
            <h3>Workout Tracking</h3>

            <p>
              Organize your daily workouts and keep track of your
              progress effortlessly.
            </p>

          </div>

          <div className="card">

            <h3>BMI Calculator</h3>

            <p>
              Calculate your Body Mass Index and understand your
              health status instantly.
            </p>

          </div>

          <div className="card">

            <h3>Fitness Goals</h3>

            <p>
              Set goals, stay motivated and achieve a healthier
              lifestyle one step at a time.
            </p>

          </div>

        </div>

      </section>

      <Footer />

    </>
  );
}

export default Home;