const Task = require('../models/Task');

// Every query includes the logged-in user's id, so users only ever see their own tasks.

// @route POST /api/tasks (protected)
const createTask = async (req, res, next) => {
  try {
    const { title, description, isCompleted, dueDate } = req.body;

    if (title === undefined || title === null || typeof title !== 'string' || title.trim() === '') {
      return res.status(400).json({ success: false, message: 'Title is required and must be a non-empty string' });
    }
    if (title.trim().length > 100) {
      return res.status(400).json({ success: false, message: 'Title cannot be longer than 100 characters' });
    }
    if (description !== undefined && typeof description !== 'string') {
      return res.status(400).json({ success: false, message: 'description must be a string' });
    }
    if (isCompleted !== undefined && typeof isCompleted !== 'boolean') {
      return res.status(400).json({ success: false, message: 'isCompleted must be a boolean (true or false)' });
    }
    if (dueDate !== undefined && dueDate !== null && Number.isNaN(Date.parse(dueDate))) {
      return res.status(400).json({ success: false, message: 'dueDate must be a valid date string' });
    }

    const task = await Task.create({
      user: req.user._id,
      title: title.trim(),
      description,
      isCompleted,
      dueDate,
    });

    res.status(201).json({ success: true, message: 'Task created successfully', data: task });
  } catch (error) {
    next(error);
  }
};

// @route GET /api/tasks?completed=true|false (protected) — returns a direct JSON array
const getTasks = async (req, res, next) => {
  try {
    const { completed } = req.query;
    const filter = { user: req.user._id };

    if (completed !== undefined) {
      if (completed !== 'true' && completed !== 'false') {
        return res.status(400).json({ success: false, message: "Invalid 'completed' query parameter. Only 'true' or 'false' is allowed." });
      }
      filter.isCompleted = completed === 'true';
    }

    const tasks = await Task.find(filter).sort({ createdAt: -1 });
    res.status(200).json(tasks);
  } catch (error) {
    next(error);
  }
};

// @route GET /api/tasks/:id (protected)
const getTask = async (req, res, next) => {
  try {
    const task = await Task.findOne({ _id: req.params.id, user: req.user._id });
    if (!task) {
      return res.status(404).json({ success: false, message: `Task with id "${req.params.id}" was not found` });
    }
    res.status(200).json({ success: true, data: task });
  } catch (error) {
    next(error);
  }
};

// @route PATCH /api/tasks/:id (protected)
const updateTask = async (req, res, next) => {
  try {
    const { title, description, isCompleted, dueDate } = req.body;
    const updates = {};

    if (title !== undefined) {
      if (typeof title !== 'string' || title.trim() === '') {
        return res.status(400).json({ success: false, message: 'Title must be a non-empty string' });
      }
      if (title.trim().length > 100) {
        return res.status(400).json({ success: false, message: 'Title cannot be longer than 100 characters' });
      }
      updates.title = title.trim();
    }
    if (description !== undefined) {
      if (typeof description !== 'string') {
        return res.status(400).json({ success: false, message: 'description must be a string' });
      }
      updates.description = description;
    }
    if (isCompleted !== undefined) {
      if (typeof isCompleted !== 'boolean') {
        return res.status(400).json({ success: false, message: 'isCompleted must be a boolean (true or false)' });
      }
      updates.isCompleted = isCompleted;
    }
    if (dueDate !== undefined && dueDate !== null && Number.isNaN(Date.parse(dueDate))) {
      return res.status(400).json({ success: false, message: 'dueDate must be a valid date string' });
    }
    if (dueDate !== undefined) updates.dueDate = dueDate;

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({ success: false, message: 'No valid fields were provided to update' });
    }

    const task = await Task.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id },
      updates,
      { returnDocument: 'after', runValidators: true }
    );

    if (!task) {
      return res.status(404).json({ success: false, message: `Task with id "${req.params.id}" was not found` });
    }

    res.status(200).json({ success: true, message: 'Task updated successfully', data: task });
  } catch (error) {
    next(error);
  }
};

// @route DELETE /api/tasks/:id (protected)
const deleteTask = async (req, res, next) => {
  try {
    const task = await Task.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    if (!task) {
      return res.status(404).json({ success: false, message: `Task with id "${req.params.id}" was not found` });
    }
    res.status(200).json({ success: true, message: 'Task deleted successfully', data: task });
  } catch (error) {
    next(error);
  }
};

module.exports = { createTask, getTasks, getTask, updateTask, deleteTask };
