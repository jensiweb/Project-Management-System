import mongoose from "mongoose";
import Task from "../models/Task.js";
import Project from "../models/Project.js";
import User from "../models/User.js";

export const createTask = async (req, res) => {
  try {
    const { projectId } = req.params;

    const { title, description, assignedTo, priority, dueDate } = req.body;

    // Validate project ID
    if (!mongoose.isValidObjectId(projectId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid project ID",
      });
    }

    // Validate required fields
    if (!title?.trim() || !description?.trim() || !assignedTo || !dueDate) {
      return res.status(400).json({
        success: false,
        message: "Please provide all required fields",
      });
    }

    // Validate employee ID
    if (!mongoose.isValidObjectId(assignedTo)) {
      return res.status(400).json({
        success: false,
        message: "Invalid employee ID",
      });
    }

    // Find manager's project
    const project = await Project.findOne({
      _id: projectId,
      manager: req.user._id,
    });

    if (!project) {
      return res.status(404).json({
        success: false,
        message: "Project not found",
      });
    }

    // Check employee exists
    const employee = await User.findOne({
      _id: assignedTo,
      role: "employee",
    });

    if (!employee) {
      return res.status(404).json({
        success: false,
        message: "Employee not found",
      });
    }

    // Check employee belongs to this project
    const isAssigned = project.teamMembers.some(
      (memberId) => memberId.toString() === assignedTo
    );

    if (!isAssigned) {
      return res.status(400).json({
        success: false,
        message: "Employee is not assigned to this project",
      });
    }

    // Validate priority
    const allowedPriorities = ["low", "medium", "high"];

    if (priority !== undefined && !allowedPriorities.includes(priority)) {
      return res.status(400).json({
        success: false,
        message: "Invalid priority",
      });
    }

    // Validate due date
    const parsedDueDate = new Date(dueDate);

    if (Number.isNaN(parsedDueDate.getTime())) {
      return res.status(400).json({
        success: false,
        message: "Invalid due date",
      });
    }

    // Create task
    const task = await Task.create({
      title: title.trim(),
      description: description.trim(),
      project: projectId,
      assignedTo,
      createdBy: req.user._id,
      priority: priority || "medium",
      dueDate: parsedDueDate,
    });

    return res.status(201).json({
      success: true,
      message: "Task created successfully",
      task,
    });
  } catch (error) {
    console.error("Create task error:", error);

    return res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
};

export const getProjectTasks = async (req, res) => {
  try {
    const { projectId } = req.params;

    // Validate project ID
    if (!mongoose.isValidObjectId(projectId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid project ID",
      });
    }

    // Find manager's project
    const project = await Project.findOne({
      _id: projectId,
      manager: req.user._id,
    });

    if (!project) {
      return res.status(404).json({
        success: false,
        message: "Project not found",
      });
    }

    // Get all tasks belonging to this project
    const tasks = await Task.find({
      project: projectId,
    })
      .populate("assignedTo", "name email")
      .populate("createdBy", "name email")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: tasks.length,
      message: "Project tasks fetched successfully",
      tasks,
    });
  } catch (error) {
    console.error("Get project tasks error:", error);

    return res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
};

export const getMyTasks = async (req, res) => {
  try {
    // Find tasks assigned to logged-in employee
    const tasks = await Task.find({
      assignedTo: req.user._id,
    })
      .populate("project", "title status")
      .populate("createdBy", "name email")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: tasks.length,
      message: "Your assigned tasks fetched successfully",
      tasks,
    });
  } catch (error) {
    console.error("Get my tasks error:", error);

    return res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
};

export const updateTask = async (req, res) => {
  try {
    const { taskId } = req.params;
    const { title, description, assignedTo, priority, dueDate, status } =
      req.body;

    // Validate task ID
    if (!mongoose.isValidObjectId(taskId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid task ID",
      });
    }

    // Find task
    const task = await Task.findById(taskId);

    if (!task) {
      return res.status(404).json({
        success: false,
        message: "Task not found",
      });
    }

    // Employee can update only their own task status
    if (req.user.role === "employee") {
      if (task.assignedTo.toString() !== req.user._id.toString()) {
        return res.status(403).json({
          success: false,
          message: "You cannot update another employee's task",
        });
      }

      // Employee can update only status
      const allowedFields = ["status"];

      const invalidFields = Object.keys(req.body).filter(
        (field) => !allowedFields.includes(field)
      );

      if (invalidFields.length > 0) {
        return res.status(403).json({
          success: false,
          message: "Employees can only update task status",
        });
      }
    }

    // Manager can update only their own project's tasks
    if (req.user.role === "manager") {
      const project = await Project.findOne({
        _id: task.project,
        manager: req.user._id,
      });

      if (!project) {
        return res.status(403).json({
          success: false,
          message: "You cannot update this task",
        });
      }

      // Update title
      if (title !== undefined) {
        if (typeof title !== "string" || !title.trim()) {
          return res.status(400).json({
            success: false,
            message: "Invalid task title",
          });
        }

        task.title = title.trim();
      }

      // Update description
      if (description !== undefined) {
        if (typeof description !== "string" || !description.trim()) {
          return res.status(400).json({
            success: false,
            message: "Invalid task description",
          });
        }

        task.description = description.trim();
      }

      // Update assigned employee
      if (assignedTo !== undefined) {
        if (!mongoose.isValidObjectId(assignedTo)) {
          return res.status(400).json({
            success: false,
            message: "Invalid employee ID",
          });
        }

        const employee = await User.findOne({
          _id: assignedTo,
          role: "employee",
        });

        if (!employee) {
          return res.status(404).json({
            success: false,
            message: "Employee not found",
          });
        }

        const isAssigned = project.teamMembers.some(
          (memberId) => memberId.toString() === assignedTo.toString()
        );

        if (!isAssigned) {
          return res.status(400).json({
            success: false,
            message: "Employee is not assigned to this project",
          });
        }

        task.assignedTo = assignedTo;
      }

      // Update priority
      if (priority !== undefined) {
        const allowedPriorities = ["low", "medium", "high"];

        if (!allowedPriorities.includes(priority)) {
          return res.status(400).json({
            success: false,
            message: "Invalid priority",
          });
        }

        task.priority = priority;
      }

      // Update due date
      if (dueDate !== undefined) {
        const parsedDate = new Date(dueDate);

        if (Number.isNaN(parsedDate.getTime())) {
          return res.status(400).json({
            success: false,
            message: "Invalid due date",
          });
        }

        task.dueDate = parsedDate;
      }
    }

    // Both Manager and assigned Employee can update status
    if (status !== undefined) {
      const allowedStatuses = ["todo", "in-progress", "completed"];

      if (!allowedStatuses.includes(status)) {
        return res.status(400).json({
          success: false,
          message: "Invalid task status",
        });
      }

      task.status = status;
    }

    await task.save();

    return res.status(200).json({
      success: true,
      message: "Task updated successfully",
      task,
    });
  } catch (error) {
    console.error("Update task error:", error);

    return res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
};

export const deleteTask = async (req, res) => {
  try {
    const { taskId } = req.params;

    // Validate task ID
    if (!mongoose.isValidObjectId(taskId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid task ID",
      });
    }

    // Find task
    const task = await Task.findById(taskId);

    if (!task) {
      return res.status(404).json({
        success: false,
        message: "Task not found",
      });
    }

    // Check whether the logged-in manager owns the task's project
    const project = await Project.findOne({
      _id: task.project,
      manager: req.user._id,
    });

    if (!project) {
      return res.status(404).json({
        success: false,
        message: "Task not found",
      });
    }

    // Delete task
    await Task.findByIdAndDelete(taskId);

    return res.status(200).json({
      success: true,
      message: "Task deleted successfully",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Server error",
      error: error.message,
    });
  }
};

export const getTaskById = async (req, res) => {
  try {
    const { taskId } = req.params;

    // Validate task ID
    if (!mongoose.isValidObjectId(taskId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid task ID",
      });
    }

    // Find task
    const task = await Task.findById(taskId)
      .populate("assignedTo", "name email")
      .populate("project", "title manager");

    if (!task) {
      return res.status(404).json({
        success: false,
        message: "Task not found",
      });
    }

    // Check whether task belongs to logged-in manager
    if (
      req.user.role === "manager" &&
      task.project.manager.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({
        success: false,
        message: "You cannot view this task",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Task fetched successfully",
      task,
    });
  } catch (error) {
    console.error("Get task error:", error);

    return res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
};
