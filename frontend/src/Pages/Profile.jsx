import { useState } from "react";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import api, { errorMessage } from "../api/client";
import { useAuth } from "../context/AuthContext";

function Profile() {
  const { user, setUser } = useAuth();
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({});
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const startEdit = () => {
    setForm({ name: user.name || "", height: user.height ?? "", weight: user.weight ?? "", goal: user.goal || "" });
    setError("");
    setEditing(true);
  };

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) return setError("Name is required");
    setSaving(true);
    setError("");
    try {
      const { data } = await api.put("/auth/me", form);
      setUser(data.user);
      setEditing(false);
    } catch (err) {
      setError(errorMessage(err, "Could not update profile"));
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <Navbar />

      <div className="profile-page">
        <div className="profile-card">
          <h1>My Profile</h1>

          {error && <p className="form-error" role="alert">{error}</p>}

          {editing ? (
            <form className="profile-form" onSubmit={handleSave} noValidate>
              <input name="name" placeholder="Full Name" value={form.name} onChange={handleChange} />
              <input type="number" name="height" placeholder="Height (cm)" value={form.height} onChange={handleChange} />
              <input type="number" name="weight" placeholder="Weight (kg)" value={form.weight} onChange={handleChange} />
              <input name="goal" placeholder="Fitness Goal" value={form.goal} onChange={handleChange} />
              <button type="submit" disabled={saving}>{saving ? "Saving..." : "Save"}</button>
              <button type="button" onClick={() => setEditing(false)}>Cancel</button>
            </form>
          ) : (
            <>
              <p><strong>Name :</strong> {user.name}</p>
              <p><strong>Email :</strong> {user.email}</p>
              <p><strong>Height :</strong> {user.height ? `${user.height} cm` : "Not set"}</p>
              <p><strong>Weight :</strong> {user.weight ? `${user.weight} kg` : "Not set"}</p>
              <p><strong>Goal :</strong> {user.goal || "Not set"}</p>
              <p><strong>Member since :</strong> {new Date(user.createdAt).toLocaleDateString()}</p>
              <button onClick={startEdit}>Edit Profile</button>
            </>
          )}
        </div>
      </div>

      <Footer />
    </>
  );
}

export default Profile;
