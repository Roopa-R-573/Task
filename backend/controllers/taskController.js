const Task = require("../models/Task");
const connectDB = require("../config/db");
const memoryTaskStore = require("../models/memoryTaskStore");
const VALID_STATUSES = ["todo", "in-progress", "done"];

function usingMemoryStore() {
  return connectDB.isMemoryFallback();
}

exports.getTasks = async (req, res, next) => {
  try {
    const { status } = req.query;
    if (status && !VALID_STATUSES.includes(status)) {
      return res.status(400).json({ message: "Invalid status. Use todo, in-progress, or done." });
    }
    if (usingMemoryStore()) {
      return res.status(200).json(memoryTaskStore.find(status));
    }
    const tasks = await Task.find(status ? { status } : {}).sort({ createdAt: -1 });
    res.status(200).json(tasks);
  } catch (error) { next(error); }
};

exports.createTask = async (req, res, next) => {
  try {
    const { title, status, dueDate } = req.body;
    if (typeof title !== "string" || !title.trim()) {
      return res.status(400).json({ message: "Title is required and must be a non-empty string." });
    }
    if (status && !VALID_STATUSES.includes(status)) {
      return res.status(400).json({ message: "Invalid status." });
    }
    if (dueDate && Number.isNaN(Date.parse(dueDate))) {
      return res.status(400).json({ message: "dueDate must be a valid date." });
    }
    if (usingMemoryStore()) {
      const task = memoryTaskStore.create({
        title: title.trim(),
        status: status || "todo",
        dueDate: dueDate || null,
      });
      return res.status(201).json(task);
    }
    const task = await Task.create({ title: title.trim(), status: status || "todo", dueDate: dueDate || null });
    res.status(201).json(task);
  } catch (error) { next(error); }
};

exports.updateTask = async (req, res, next) => {
  try {
    const { title, status, dueDate } = req.body;
    const updates = {};
    if (title !== undefined) {
      if (typeof title !== "string" || !title.trim()) return res.status(400).json({ message: "Title cannot be empty." });
      updates.title = title.trim();
    }
    if (status !== undefined) {
      if (!VALID_STATUSES.includes(status)) return res.status(400).json({ message: "Invalid status." });
      updates.status = status;
    }
    if (dueDate !== undefined) {
      if (dueDate !== null && dueDate !== "" && Number.isNaN(Date.parse(dueDate))) {
        return res.status(400).json({ message: "dueDate must be a valid date." });
      }
      updates.dueDate = dueDate || null;
    }
    if (!Object.keys(updates).length) return res.status(400).json({ message: "Provide at least one field to update." });
    if (usingMemoryStore()) {
      const task = memoryTaskStore.update(req.params.id, updates);
      if (!task) return res.status(404).json({ message: "Task not found." });
      return res.status(200).json(task);
    }
    const task = await Task.findByIdAndUpdate(req.params.id, updates, { new: true, runValidators: true });
    if (!task) return res.status(404).json({ message: "Task not found." });
    res.status(200).json(task);
  } catch (error) {
    if (error.name === "CastError") return res.status(400).json({ message: "Invalid task ID." });
    next(error);
  }
};

exports.deleteTask = async (req, res, next) => {
  try {
    if (usingMemoryStore()) {
      const task = memoryTaskStore.delete(req.params.id);
      if (!task) return res.status(404).json({ message: "Task not found." });
      return res.status(200).json({ message: "Task deleted successfully." });
    }
    const task = await Task.findByIdAndDelete(req.params.id);
    if (!task) return res.status(404).json({ message: "Task not found." });
    res.status(200).json({ message: "Task deleted successfully." });
  } catch (error) {
    if (error.name === "CastError") return res.status(400).json({ message: "Invalid task ID." });
    next(error);
  }
};
