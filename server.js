// TaskFlow backend: Node + Express + MongoDB (Mongoose)
// Setup: npm init -y && npm i express mongoose cors
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

const app = express();
app.use(cors());          // allow the React app to call this API
app.use(express.json());  // read JSON from req.body

// 1. Connect to MongoDB
mongoose
  .connect("mongodb://127.0.0.1:27017/taskflow")
  .then(() => console.log("MongoDB connected"))
  .catch((err) => console.log(err));

// 2. Schema: what a task looks like
const taskSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, default: "" },
    priority: { type: String, enum: ["Low", "Medium", "High"], default: "Medium" },
    status: { type: String, enum: ["Pending", "In Progress", "Completed"], default: "Pending" },
  },
  { timestamps: true }
);
const Task = mongoose.model("Task", taskSchema);

// 3. REST API (CRUD)

// READ all tasks, with optional ?search=...&status=...
app.get("/api/tasks", async (req, res) => {
  try {
    const { search, status } = req.query;
    const filter = {};
    if (search) filter.title = { $regex: search, $options: "i" }; // search by title
    if (status) filter.status = status;                            // filter by status
    const tasks = await Task.find(filter).sort({ createdAt: -1 });
    res.json(tasks);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// CREATE a task
app.post("/api/tasks", async (req, res) => {
  try {
    if (!req.body.title || !req.body.title.trim()) {
      return res.status(400).json({ message: "Title is required" });
    }
    const task = await Task.create(req.body);
    res.status(201).json(task);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// UPDATE a task
app.put("/api/tasks/:id", async (req, res) => {
  try {
    const task = await Task.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!task) return res.status(404).json({ message: "Task not found" });
    res.json(task);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// DELETE a task
app.delete("/api/tasks/:id", async (req, res) => {
  try {
    const task = await Task.findByIdAndDelete(req.params.id);
    if (!task) return res.status(404).json({ message: "Task not found" });
    res.json({ message: "Task deleted" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

app.listen(5000, () => console.log("Server running on port 5000"));
