import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import api, { errorMessage } from "../api/client";
import { useAuth } from "../context/AuthContext";

function bmiLabel(bmi) {
  if (bmi == null) return "Add height & weight in Profile";
  if (bmi < 18.5) return "Underweight";
  if (bmi < 25) return "Healthy Range";
  if (bmi < 30) return "Overweight";
  return "Obese";
}

function Dashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .get("/dashboard/stats")
      .then((res) => setStats(res.data))
      .catch((err) => setError(errorMessage(err, "Could not load stats")));
  }, []);

  const maxDuration = stats ? Math.max(1, ...stats.daily.map((d) => d.duration)) : 1;

  return (
    <>
      <Navbar />

      <div className="dashboard">
        <h1>Welcome Back, {user?.name}</h1>

        {error && <p className="form-error" role="alert">{error}</p>}
        {!stats && !error && <p className="page-status">Loading stats...</p>}

        {stats && (
          <>
            <div className="dashboard-cards">
              <div className="dashboard-card">
                <h2>This Week</h2>
                <h1>{stats.weekly.workouts}</h1>
                <p>Workouts (last 7 days)</p>
              </div>

              <div className="dashboard-card">
                <h2>Sets</h2>
                <h1>{stats.weekly.sets}</h1>
                <p>{stats.weekly.reps} total reps this week</p>
              </div>

              <div className="dashboard-card">
                <h2>Duration</h2>
                <h1>{stats.weekly.duration}</h1>
                <p>Minutes trained this week</p>
              </div>

              <div className="dashboard-card">
                <h2>Streak</h2>
                <h1>{stats.streak}</h1>
                <p>Consecutive day{stats.streak === 1 ? "" : "s"}</p>
              </div>

              <div className="dashboard-card">
                <h2>BMI</h2>
                <h1>{stats.bmi ?? "--"}</h1>
                <p>{bmiLabel(stats.bmi)}</p>
              </div>
            </div>

            <div className="info-card">
              <h2>Last 7 Days (minutes)</h2>
              <div className="week-chart">
                {stats.daily.map((d) => (
                  <div className="week-bar" key={d.date} title={`${d.date}: ${d.workouts} workouts, ${d.duration} min`}>
                    <span className="week-bar-value">{d.duration || ""}</span>
                    <div className="week-bar-fill" style={{ height: `${(d.duration / maxDuration) * 100}%` }} />
                    <span className="week-bar-label">
                      {new Date(`${d.date}T00:00:00Z`).toLocaleDateString(undefined, { weekday: "short", timeZone: "UTC" })}
                    </span>
                  </div>
                ))}
              </div>
              <p>
                All time: {stats.allTime.workouts} workouts, {stats.allTime.duration} minutes.{" "}
                {stats.allTime.workouts === 0 && <Link to="/workout">Log your first workout →</Link>}
              </p>
            </div>
          </>
        )}
      </div>

      <Footer />
    </>
  );
}

export default Dashboard;
