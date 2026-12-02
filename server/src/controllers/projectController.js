import Project from "../models/Project.js";
import User from "../models/User.js";
import mongoose from "mongoose";

export const createProject = async (req, res) => {
  try {
    const { title, description, teamMembers, startDate, dueDate } = req.body;

    // Validate required fields
    if (!title || !description || !startDate || !dueDate) {
      return res.status(400).json({
        success: false,
        message: "All required fields must be provided",
      });
    }

    // Validate dates
    const start = new Date(startDate);
    const due = new Date(dueDate);

    if (
      Number.isNaN(start.getTime()) ||
      Number.isNaN(due.getTime()) ||
      due < start
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide valid project dates",
      });
    }

    // Validate team members
    const members = teamMembers || [];

    if (!Array.isArray(members)) {
      return res.status(400).json({
        success: false,
        message: "Team members must be an array",
      });
    }

    const uniqueMembers = [...new Set(members)];

    const invalidIds = uniqueMembers.some(
      (id) => !mongoose.isValidObjectId(id)
    );

    if (invalidIds) {
      return res.status(400).json({
        success: false,
        message: "Invalid employee ID",
      });
    }

    // Check that all assigned users are employees
    const employees = await User.find({
      _id: { $in: uniqueMembers },
      role: "employee",
    }).select("_id");

    if (employees.length !== uniqueMembers.length) {
      return res.status(400).json({
        success: false,
        message: "One or more employees do not exist",
      });
    }

    // Create project
    const project = await Project.create({
      title,
      description,
      manager: req.user._id,
      teamMembers: employees.map((employee) => employee._id),
      startDate: start,
      dueDate: due,
    });

    return res.status(201).json({
      success: true,
      message: "Project created successfully",
      project,
    });
  } catch (error) {
    console.error("Create project error:", error);

    return res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
};

export const getMyProjects = async (req, res) => {
  try {
    const projects = await Project.find({
      manager: req.user._id,
    })
      .populate("manager", "name email")
      .populate("teamMembers", "name email")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: projects.length,
      message: "Projects fetched successfully",
      projects,
    });
  } catch (error) {
    console.error("Get projects error:", error);

    return res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
};

// Get single project
export const getProjectById = async (req, res) => {
  try {
    const { projectId } = req.params;

    // Validate project ID
    if (!mongoose.isValidObjectId(projectId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid project ID",
      });
    }

    // Find project belonging to logged-in manager
    const project = await Project.findOne({
      _id: projectId,
      manager: req.user._id,
    })
      .populate("manager", "name email")
      .populate("teamMembers", "name email");

    if (!project) {
      return res.status(404).json({
        success: false,
        message: "Project not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Project fetched successfully",
      project,
    });
  } catch (error) {
    console.error("Get project error:", error);

    return res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
};

export const updateProject = async (req, res) => {
  try {
    const { projectId } = req.params;

    const { title, description, status, startDate, dueDate, teamMembers } =
      req.body;

    // Validate project ID
    if (!mongoose.isValidObjectId(projectId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid project ID",
      });
    }

    // Find project belonging to logged-in manager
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

    // Update title
    if (title !== undefined) {
      if (!title.trim()) {
        return res.status(400).json({
          success: false,
          message: "Title cannot be empty",
        });
      }

      project.title = title.trim();
    }

    // Update description
    if (description !== undefined) {
      if (!description.trim()) {
        return res.status(400).json({
          success: false,
          message: "Description cannot be empty",
        });
      }

      project.description = description.trim();
    }

    // Update status
    if (status !== undefined) {
      const allowedStatuses = [
        "planning",
        "in-progress",
        "completed",
        "on-hold",
      ];

      if (!allowedStatuses.includes(status)) {
        return res.status(400).json({
          success: false,
          message: "Invalid project status",
        });
      }

      project.status = status;
    }

    // Update dates
    const newStartDate =
      startDate !== undefined ? new Date(startDate) : project.startDate;

    const newDueDate =
      dueDate !== undefined ? new Date(dueDate) : project.dueDate;

    if (
      (startDate !== undefined && Number.isNaN(newStartDate.getTime())) ||
      (dueDate !== undefined && Number.isNaN(newDueDate.getTime())) ||
      newDueDate < newStartDate
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide valid project dates",
      });
    }

    if (startDate !== undefined) {
      project.startDate = newStartDate;
    }

    if (dueDate !== undefined) {
      project.dueDate = newDueDate;
    }

    // Update assigned employees
    if (teamMembers !== undefined) {
      if (!Array.isArray(teamMembers)) {
        return res.status(400).json({
          success: false,
          message: "Team members must be an array",
        });
      }

      const validIds = teamMembers.every((id) => mongoose.isValidObjectId(id));

      if (!validIds) {
        return res.status(400).json({
          success: false,
          message: "Invalid employee ID",
        });
      }

      const employees = await User.find({
        _id: { $in: teamMembers },
        role: "employee",
      }).select("_id");

      if (employees.length !== new Set(teamMembers).size) {
        return res.status(400).json({
          success: false,
          message: "One or more employees are invalid",
        });
      }

      project.teamMembers = [...new Set(teamMembers)];
    }

    await project.save();

    return res.status(200).json({
      success: true,
      message: "Project updated successfully",
      project,
    });
  } catch (error) {
    console.error("Update project error:", error);

    return res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
};

export const deleteProject = async (req, res) => {
  try {
    const { projectId } = req.params;

    // Validate project ID
    if (!mongoose.isValidObjectId(projectId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid project ID",
      });
    }

    // Find project belonging to logged-in manager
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

    // Delete project
    await Project.findByIdAndDelete(projectId);

    return res.status(200).json({
      success: true,
      message: "Project deleted successfully",
    });
  } catch (error) {
    console.error("Delete project error:", error);

    return res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
};

export const assignEmployees = async (req, res) => {
  try {
    const { projectId } = req.params;
    const { teamMembers } = req.body;

    // Validate project ID
    if (!mongoose.isValidObjectId(projectId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid project ID",
      });
    }

    // Validate team members
    if (!Array.isArray(teamMembers)) {
      return res.status(400).json({
        success: false,
        message: "Team members must be an array",
      });
    }

    // Remove duplicate IDs
    const uniqueMembers = [...new Set(teamMembers)];

    // Validate employee IDs
    const invalidIds = uniqueMembers.some(
      (id) => !mongoose.isValidObjectId(id)
    );

    if (invalidIds) {
      return res.status(400).json({
        success: false,
        message: "Invalid employee ID",
      });
    }

    // Find manager's own project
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

    // Check whether all IDs belong to employees
    const employees = await User.find({
      _id: { $in: uniqueMembers },
      role: "employee",
    }).select("_id name email");

    if (employees.length !== uniqueMembers.length) {
      return res.status(400).json({
        success: false,
        message: "One or more employees do not exist",
      });
    }

    // Assign employees
    const existingMembers = project.teamMembers.map((id) => id.toString());

    const newMembers = employees.map((employee) => employee._id.toString());

    project.teamMembers = [...new Set([...existingMembers, ...newMembers])];

    await project.save();

    return res.status(200).json({
      success: true,
      message: "Employees assigned successfully",
      project,
    });
  } catch (error) {
    console.error("Assign employees error:", error);

    return res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
};

export const getMyAssignedProjects = async (req, res) => {
  try {
    const projects = await Project.find({
      teamMembers: req.user._id,
    })
      .populate("manager", "name email")
      .populate("teamMembers", "name email")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: projects.length,
      projects,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Server error",
      error: error.message,
    });
  }
};

export const getMyProjectById = async (req, res) => {
  try {
    const { projectId } = req.params;

    // Validate project ID
    if (!mongoose.isValidObjectId(projectId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid project ID",
      });
    }

    // Find project only if employee is assigned
    const project = await Project.findOne({
      _id: projectId,
      teamMembers: req.user._id,
    })
      .populate("manager", "name email")
      .populate("teamMembers", "name email");

    // Check whether project exists and employee is assigned
    if (!project) {
      return res.status(404).json({
        success: false,
        message: "Project not found or you are not assigned to this project",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Project details fetched successfully",
      project,
    });
  } catch (error) {
    console.error("Get employee project error:", error);

    return res.status(500).json({
      success: false,
      message: "Server error while fetching project details",
    });
  }
};

// Manager: Remove Employee from Project
export const removeEmployee = async (req, res) => {
  try {
    const { projectId } = req.params;
    const { employeeId } = req.body;

    // 1. Validate project ID
    if (!mongoose.isValidObjectId(projectId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid project ID",
      });
    }

    // 2. Validate employee ID
    if (!mongoose.isValidObjectId(employeeId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid employee ID",
      });
    }

    // 3. Find manager's own project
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

    // 4. Check whether employee is assigned
    const isAssigned = project.teamMembers.some(
      (id) => id.toString() === employeeId
    );

    if (!isAssigned) {
      return res.status(404).json({
        success: false,
        message: "Employee is not assigned to this project",
      });
    }

    // 5. Remove employee
    project.teamMembers = project.teamMembers.filter(
      (id) => id.toString() !== employeeId
    );

    await project.save();

    return res.status(200).json({
      success: true,
      message: "Employee removed from project successfully",
      project,
    });
  } catch (error) {
    console.error("Remove employee error:", error);

    return res.status(500).json({
      success: false,
      message: "Server error while removing employee",
    });
  }
};
