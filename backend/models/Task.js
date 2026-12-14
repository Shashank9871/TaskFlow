import mongoose from "mongoose";

export const TASK_PRIORITIES = ["Low", "Medium", "High"];
export const TASK_STATUSES = ["Pending", "In Progress", "Completed"];

const taskSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Task title is required"],
      trim: true,
      minlength: [1, "Task title cannot be empty"],
      maxlength: [120, "Task title cannot exceed 120 characters"]
    },
    description: {
      type: String,
      trim: true,
      default: "",
      set: (value) => (value == null ? "" : value),
      maxlength: [1000, "Description cannot exceed 1000 characters"]
    },
    priority: {
      type: String,
      required: [true, "Priority is required"],
      enum: {
        values: TASK_PRIORITIES,
        message: "Priority must be Low, Medium, or High"
      },
      default: "Medium"
    },
    status: {
      type: String,
      required: [true, "Status is required"],
      enum: {
        values: TASK_STATUSES,
        message: "Status must be Pending, In Progress, or Completed"
      },
      default: "Pending"
    },
    dueDate: {
      type: Date,
      default: null,
      validate: {
        validator: (value) => value === null || !Number.isNaN(value.getTime()),
        message: "Due date must be a valid date"
      }
    }
  },
  {
    timestamps: true
  }
);

taskSchema.index({ status: 1, priority: 1, createdAt: -1 });
taskSchema.index({ createdAt: -1 });

const Task = mongoose.model("Task", taskSchema);

export default Task;
