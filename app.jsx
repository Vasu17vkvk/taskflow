// TaskFlow frontend: React (Vite). Replace src/App.jsx with this file.
// Setup: npm create vite@latest client -- --template react
import { useState, useEffect } from "react";

const API = "http://localhost:5000/api/tasks";
const emptyForm = { title: "", description: "", priority: "Medium", status: "Pending" };

export default function App() {
  const [tasks, setTasks] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null); // null = creating, id = editing
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [error, setError] = useState("");

  // Load tasks (re-runs when search or filter changes)
  const loadTasks = async () => {
    try {
      const params = new URLSearchParams();
      if (search) params.append("search", search);
      if (statusFilter) params.append("status", statusFilter);
      const res = await fetch(`${API}?${params}`);
      setTasks(await res.json());
    } catch {
      setError("Could not load tasks");
    }
  };

  useEffect(() => {
    loadTasks();
  }, [search, statusFilter]);

  // Update form state when typing
  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  // Create or update
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) return setError("Title is required"); // validation
    setError("");
    try {
      const res = await fetch(editingId ? `${API}/${editingId}` : API, {
        method: editingId ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (!res.ok) throw new Error();
      setForm(emptyForm);
      setEditingId(null);
      loadTasks();
    } catch {
      setError("Could not save task");
    }
  };

  // Delete
  const handleDelete = async (id) => {
    await fetch(`${API}/${id}`, { method: "DELETE" });
    loadTasks();
  };

  // Fill the form to edit
  const handleEdit = (task) => {
    setEditingId(task._id);
    setForm({
      title: task.title,
      description: task.description,
      priority: task.priority,
      status: task.status,
    });
  };

  return (
    <div style={{ maxWidth: 600, margin: "20px auto", padding: 16, fontFamily: "sans-serif" }}>
      <h1>TaskFlow</h1>

      {/* Add / Edit form */}
      <form onSubmit={handleSubmit} style={{ display: "grid", gap: 8 }}>
        <input name="title" placeholder="Title" value={form.title} onChange={handleChange} />
        <input name="description" placeholder="Description" value={form.description} onChange={handleChange} />
        <select name="priority" value={form.priority} onChange={handleChange}>
          <option>Low</option>
          <option>Medium</option>
          <option>High</option>
        </select>
        <select name="status" value={form.status} onChange={handleChange}>
          <option>Pending</option>
          <option>In Progress</option>
          <option>Completed</option>
        </select>
        <button type="submit">{editingId ? "Update task" : "Add task"}</button>
        {error && <p style={{ color: "red" }}>{error}</p>}
      </form>

      {/* Search and filter */}
      <div style={{ display: "flex", gap: 8, margin: "16px 0" }}>
        <input
          placeholder="Search by title"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
          <option value="">All</option>
          <option>Pending</option>
          <option>In Progress</option>
          <option>Completed</option>
        </select>
      </div>

      {/* Task list */}
      {tasks.length === 0 && <p>No tasks yet.</p>}
      {tasks.map((task) => (
        <div key={task._id} style={{ border: "1px solid #ccc", padding: 10, marginBottom: 8 }}>
          <strong>{task.title}</strong>
          <p>{task.description}</p>
          <p>Priority: {task.priority} | Status: {task.status}</p>
          <button onClick={() => handleEdit(task)}>Edit</button>{" "}
          <button onClick={() => handleDelete(task._id)}>Delete</button>
        </div>
      ))}
    </div>
  );
}
