import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

function Workout() {
  return (
    <>
      <Navbar />

      <div className="workout-page">

        <h1>Workout Tracker</h1>

        <div className="workout-form">

          <input type="text" placeholder="Exercise Name" />

          <input type="number" placeholder="Sets" />

          <input type="number" placeholder="Reps" />

          <input type="number" placeholder="Duration (mins)" />

          <button>Add Workout</button>

        </div>

        <div className="workout-list">

          <div className="workout-card">

            <h3>Push Ups</h3>

            <p>Sets : 3</p>

            <p>Reps : 15</p>

            <p>Duration : 20 mins</p>

            <button>Edit</button>

            <button>Delete</button>

          </div>

          <div className="workout-card">

            <h3>Squats</h3>

            <p>Sets : 4</p>

            <p>Reps : 12</p>

            <p>Duration : 30 mins</p>

            <button>Edit</button>

            <button>Delete</button>

          </div>

        </div>

      </div>

      <Footer />
    </>
  );
}

export default Workout;