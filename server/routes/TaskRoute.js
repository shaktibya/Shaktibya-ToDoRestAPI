const express = require("express");
const mongoose = require("mongoose");

const Task = require("../models/Task");

const router = express.Router();

// Check whether the ID in the URL is a valid MongoDB ObjectId
function validateTaskId(req, res, next) {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ error: "Invalid task ID format" });
  }

  next();
}

// CREATE TASK
// POST /api/tasks
router.post("/", async (req, res, next) => {
  try {
    const { title, description, isCompleted, dueDate } = req.body;

    if (!title || !title.trim()) {
      return res.status(400).json({ error: "Title is required" });
    }

    const task = await Task.create({
      title,
      description,
      isCompleted,
      dueDate
    });

    res.status(201).json(task);
  } catch (err) {
    if (err.name === "ValidationError" || err.name === "CastError") {
      return res.status(400).json({ error: err.message });
    }

    next(err);
  }
});

// READ ALL TASKS
// GET /api/tasks
// GET /api/tasks?completed=true
router.get("/", async (req, res, next) => {
  try {
    const { completed } = req.query;
    const filter = {};

    if (completed !== undefined) {
      if (completed !== "true" && completed !== "false") {
        return res
          .status(400)
          .json({ error: "completed must be true or false" });
      }

      filter.isCompleted = completed === "true";
    }

    const tasks = await Task.find(filter).sort({ createdAt: -1 });

    res.status(200).json(tasks);
  } catch (err) {
    next(err);
  }
});

// READ ONE TASK
// GET /api/tasks/:id
router.get("/:id", validateTaskId, async (req, res, next) => {
  try {
    const task = await Task.findById(req.params.id);

    if (!task) {
      return res.status(404).json({ error: "Task not found" });
    }

    res.status(200).json(task);
  } catch (err) {
    next(err);
  }
});

// UPDATE TASK
// PATCH /api/tasks/:id
router.patch("/:id", validateTaskId, async (req, res, next) => {
  try {
    const { title, description, isCompleted, dueDate } = req.body;

    if (title !== undefined && (!title || !title.trim())) {
      return res.status(400).json({ error: "Title cannot be empty" });
    }

    const updatedTask = await Task.findByIdAndUpdate(
      req.params.id,
      { title, description, isCompleted, dueDate },
      {
        new: true,
        runValidators: true
      }
    );

    if (!updatedTask) {
      return res.status(404).json({ error: "Task not found" });
    }

    res.status(200).json(updatedTask);
  } catch (err) {
    if (err.name === "ValidationError" || err.name === "CastError") {
      return res.status(400).json({ error: err.message });
    }

    next(err);
  }
});

// DELETE TASK
// DELETE /api/tasks/:id
router.delete("/:id", validateTaskId, async (req, res, next) => {
  try {
    const task = await Task.findByIdAndDelete(req.params.id);

    if (!task) {
      return res.status(404).json({ error: "Task not found" });
    }

    res.status(200).json({ message: "Task deleted successfully" });
  } catch (err) {
    next(err);
  }
});

module.exports = router;