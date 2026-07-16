import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

function Profile() {
  return (
    <>
      <Navbar />

      <div className="profile-page">

        <div className="profile-card">

          <h1>My Profile</h1>

          <p><strong>Name :</strong> Prashanth S</p>

          <p><strong>Email :</strong> prashanth45@gmail.com</p>

          <p><strong>Height :</strong> 165 cm</p>

          <p><strong>Weight :</strong> 58 kg</p>

          <p><strong>Goal :</strong> Gain Strength</p>

          <button>Edit Profile</button>

        </div>

      </div>

      <Footer />

    </>
  );
}

export default Profile;