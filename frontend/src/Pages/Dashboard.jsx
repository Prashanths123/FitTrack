import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

function Dashboard() {
  return (
    <>
      <Navbar />

      <div className="dashboard">

        <h1>Welcome Back</h1>

        <div className="dashboard-cards">

          <div className="dashboard-card">
            <h2>Today's Workout</h2>
            <h1>5</h1>
            <p>Exercises Completed</p>
          </div>

          <div className="dashboard-card">
            <h2>BMI</h2>
            <h1>22.4</h1>
            <p>Healthy Range</p>
          </div>

          <div className="dashboard-card">
            <h2>Calories</h2>
            <h1>580</h1>
            <p>Burned Today</p>
          </div>

          <div className="dashboard-card">
            <h2>Goal</h2>
            <h1>78%</h1>
            <p>Weekly Progress</p>
          </div>

        </div>

        <div className="info-card">

          <h2>Today's Summary</h2>

          <p>
            Great work today! You've completed your workout,
            maintained a healthy BMI and are progressing well
            towards your weekly fitness goal.
          </p>

        </div>

      </div>

      <Footer />
    </>
  );
}

export default Dashboard;