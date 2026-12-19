import { useEffect, useState } from "react";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import api, { errorMessage } from "../api/client";

const EMPTY = { exercise: "", sets: "", reps: "", duration: "", date: "" };
const today = () => new Date().toISOString().slice(0, 10);

function validate(f) {
  if (!f.exercise.trim()) return "Exercise name is required";
  for (const [k, label, max] of [["sets", "Sets", 100], ["reps", "Reps", 1000], ["duration", "Duration", 600]]) {
    const n = Number(f[k]);
    if (f[k] === "" || !Number.isInteger(n) || n < 1 || n > max) return `${label} must be a whole number between 1 and ${max}`;
  }
  return "";
}

function Workout() {
  const [workouts, setWorkouts] = useState([]);
  const [form, setForm] = useState(EMPTY);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .get("/workouts")
      .then((res) => setWorkouts(res.data))
      .catch((err) => setError(errorMessage(err, "Could not load workouts")))
      .finally(() => setLoading(false));
  }, []);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const resetForm = () => {
    setForm(EMPTY);
    setEditingId(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const msg = validate(form);
    if (msg) return setError(msg);
    setSaving(true);
    setError("");
    const payload = {
      exercise: form.exercise.trim(),
      sets: Number(form.sets),
      reps: Number(form.reps),
      duration: Number(form.duration),
      ...(form.date ? { date: form.date } : {}),
    };
    try {
      if (editingId) {
        const { data } = await api.put(`/workouts/${editingId}`, payload);
        setWorkouts((list) => list.map((w) => (w._id === editingId ? data : w)));
      } else {
        const { data } = await api.post("/workouts", payload);
        setWorkouts((list) => [data, ...list]);
      }
      resetForm();
    } catch (err) {
      setError(errorMessage(err, "Could not save workout"));
    } finally {
      setSaving(false);
    }
  };

  const startEdit = (w) => {
    setEditingId(w._id);
    setError("");
    setForm({ exercise: w.exercise, sets: w.sets, reps: w.reps, duration: w.duration, date: w.date?.slice(0, 10) || "" });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this workout?")) return;
    setError("");
    try {
      await api.delete(`/workouts/${id}`);
      setWorkouts((list) => list.filter((w) => w._id !== id));
      if (editingId === id) resetForm();
    } catch (err) {
      setError(errorMessage(err, "Could not delete workout"));
    }
  };

  return (
    <>
      <Navbar />

      <div className="workout-page">
        <h1>Workout Tracker</h1>

        <form className="workout-form" onSubmit={handleSubmit} noValidate>
          <input type="text" name="exercise" placeholder="Exercise Name" value={form.exercise} onChange={handleChange} />
          <input type="number" name="sets" placeholder="Sets" min="1" value={form.sets} onChange={handleChange} />
          <input type="number" name="reps" placeholder="Reps" min="1" value={form.reps} onChange={handleChange} />
          <input type="number" name="duration" placeholder="Duration (mins)" min="1" value={form.duration} onChange={handleChange} />
          <input type="date" name="date" max={today()} value={form.date} onChange={handleChange} aria-label="Workout date" />
          <button type="submit" disabled={saving}>
            {saving ? "Saving..." : editingId ? "Update Workout" : "Add Workout"}
          </button>
          {editingId && <button type="button" onClick={resetForm}>Cancel</button>}
        </form>

        {error && <p className="form-error" role="alert">{error}</p>}

        {loading ? (
          <p className="page-status">Loading workouts...</p>
        ) : workouts.length === 0 ? (
          <p className="page-status">No workouts yet. Add your first one above.</p>
        ) : (
          <div className="workout-list">
            {workouts.map((w) => (
              <div className="workout-card" key={w._id}>
                <h3>{w.exercise}</h3>
                <p>Sets : {w.sets}</p>
                <p>Reps : {w.reps}</p>
                <p>Duration : {w.duration} mins</p>
                <p>Date : {new Date(w.date).toLocaleDateString()}</p>
                <button onClick={() => startEdit(w)}>Edit</button>
                <button onClick={() => handleDelete(w._id)}>Delete</button>
              </div>
            ))}
          </div>
        )}
      </div>

      <Footer />
    </>
  );
}

export default Workout;
