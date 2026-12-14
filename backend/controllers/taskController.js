import mongoose from "mongoose";
import Task, { TASK_PRIORITIES, TASK_STATUSES } from "../models/Task.js";

const buildValidationErrorResponse = (error) => {
  const errors = Object.values(error.errors).map((err) => ({
    field: err.path,
    message: err.message
  }));

  return {
    success: false,
    message: errors[0]?.message || "Validation failed",
    errors
  };
};

const parseDueDate = (dueDate) => {
  if (dueDate === undefined) {
    return { provided: false, value: undefined };
  }
  if (dueDate === null || dueDate === "") {
    return { provided: true, value: null };
  }
  const parsed = new Date(dueDate);
  if (Number.isNaN(parsed.getTime())) {
    return { provided: true, invalid: true };
  }
  return { provided: true, value: parsed };
};

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const computeTaskStats = async () => {
  const [total, pending, inProgress, completed] = await Promise.all([
    Task.countDocuments(),
    Task.countDocuments({ status: "Pending" }),
    Task.countDocuments({ status: "In Progress" }),
    Task.countDocuments({ status: "Completed" })
  ]);

  return { total, pending, inProgress, completed };
};

export const getTasks = async (req, res, next) => {
  try {
    const { status, priority, search } = req.query;
    const filter = {};

    if (status && status !== "All") {
      if (!TASK_STATUSES.includes(status)) {
        return res.status(400).json({
          success: false,
          message: `Invalid status filter. Allowed values: ${TASK_STATUSES.join(", ")}`
        });
      }
      filter.status = status;
    }

    if (priority && priority !== "All") {
      if (!TASK_PRIORITIES.includes(priority)) {
        return res.status(400).json({
          success: false,
          message: `Invalid priority filter. Allowed values: ${TASK_PRIORITIES.join(", ")}`
        });
      }
      filter.priority = priority;
    }

    if (typeof search === "string" && search.trim() !== "") {
      filter.title = { $regex: escapeRegex(search.trim()), $options: "i" };
    }

    const [tasks, stats] = await Promise.all([
      Task.find(filter).sort({ createdAt: -1 }),
      computeTaskStats()
    ]);

    return res.status(200).json({
      success: true,
      count: tasks.length,
      stats,
      data: tasks
    });
  } catch (error) {
    return next(error);
  }
};

export const getTaskById = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid task ID format"
      });
    }

    const task = await Task.findById(id);

    if (!task) {
      return res.status(404).json({
        success: false,
        message: "Task not found"
      });
    }

    return res.status(200).json({
      success: true,
      data: task
    });
  } catch (error) {
    return next(error);
  }
};

export const createTask = async (req, res, next) => {
  try {
    const { title, description, priority, status, dueDate } = req.body ?? {};

    const parsedDueDate = parseDueDate(dueDate);
    if (parsedDueDate.invalid) {
      return res.status(400).json({
        success: false,
        message: "Invalid due date format"
      });
    }

    const taskData = {
      title,
      description,
      priority,
      status
    };

    if (parsedDueDate.provided) {
      taskData.dueDate = parsedDueDate.value;
    }

    const task = await Task.create(taskData);

    return res.status(201).json({
      success: true,
      message: "Task created successfully",
      data: task
    });
  } catch (error) {
    if (error.name === "ValidationError") {
      return res.status(400).json(buildValidationErrorResponse(error));
    }
    if (error.name === "CastError") {
      return res.status(400).json({
        success: false,
        message: `Invalid value for ${error.path}`
      });
    }
    return next(error);
  }
};

export const updateTask = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid task ID format"
      });
    }

    const { title, description, priority, status, dueDate } = req.body ?? {};
    const updates = {};

    if (title !== undefined) updates.title = title;
    if (description !== undefined) updates.description = description;
    if (priority !== undefined) updates.priority = priority;
    if (status !== undefined) updates.status = status;

    const parsedDueDate = parseDueDate(dueDate);
    if (parsedDueDate.invalid) {
      return res.status(400).json({
        success: false,
        message: "Invalid due date format"
      });
    }
    if (parsedDueDate.provided) {
      updates.dueDate = parsedDueDate.value;
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        success: false,
        message: "No valid fields provided for update"
      });
    }

    const updatedTask = await Task.findByIdAndUpdate(id, updates, {
      new: true,
      runValidators: true
    });

    if (!updatedTask) {
      return res.status(404).json({
        success: false,
        message: "Task not found"
      });
    }

    return res.status(200).json({
      success: true,
      message: "Task updated successfully",
      data: updatedTask
    });
  } catch (error) {
    if (error.name === "ValidationError") {
      return res.status(400).json(buildValidationErrorResponse(error));
    }
    if (error.name === "CastError") {
      return res.status(400).json({
        success: false,
        message: `Invalid value for ${error.path}`
      });
    }
    return next(error);
  }
};

export const deleteTask = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid task ID format"
      });
    }

    const deletedTask = await Task.findByIdAndDelete(id);

    if (!deletedTask) {
      return res.status(404).json({
        success: false,
        message: "Task not found"
      });
    }

    return res.status(200).json({
      success: true,
      message: "Task deleted successfully",
      data: deletedTask
    });
  } catch (error) {
    return next(error);
  }
};
