import User from "../models/User.js";
import Project from "../models/Project.js";
import Task from "../models/Task.js";

// Get logged-in employee profile
export const getMyProfile = async (req, res) => {
  try {
    // Get employee details using the logged-in user's ID
    const user = await User.findById(req.user._id).select(
      "name email role createdAt"
    );

    // Check whether user exists
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Profile fetched successfully",
      user,
    });
  } catch (error) {
    console.error("Get profile error:", error);

    return res.status(500).json({
      success: false,
      message: "Server error while fetching profile",
    });
  }
};

// Update logged-in employee profile
export const updateMyProfile = async (req, res) => {
  try {
    const { name } = req.body;

    // Validate name
    if (!name || typeof name !== "string" || !name.trim()) {
      return res.status(400).json({
        success: false,
        message: "Name is required",
      });
    }

    // Find logged-in employee
    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    // Update name
    user.name = name.trim();

    await user.save();

    return res.status(200).json({
      success: true,
      message: "Profile updated successfully",
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    console.error("Update profile error:", error);

    return res.status(500).json({
      success: false,
      message: "Server error while updating profile",
    });
  }
};

// Employee: Get Dashboard Statistics
export const getEmployeeDashboard = async (req, res) => {
  try {
    // Count assigned projects
    const totalProjects = await Project.countDocuments({
      teamMembers: req.user._id,
    });

    // Count all assigned tasks
    const totalTasks = await Task.countDocuments({
      assignedTo: req.user._id,
    });

    // Count pending tasks
    const pendingTasks = await Task.countDocuments({
      assignedTo: req.user._id,
      status: "todo",
    });

    // Count in-progress tasks
    const inProgressTasks = await Task.countDocuments({
      assignedTo: req.user._id,
      status: "in-progress",
    });

    // Count completed tasks
    const completedTasks = await Task.countDocuments({
      assignedTo: req.user._id,
      status: "completed",
    });

    return res.status(200).json({
      success: true,
      message: "Employee dashboard fetched successfully",
      dashboard: {
        totalProjects,
        totalTasks,
        pendingTasks,
        inProgressTasks,
        completedTasks,
      },
    });
  } catch (error) {
    console.error("Employee dashboard error:", error);

    return res.status(500).json({
      success: false,
      message: "Server error while fetching employee dashboard",
    });
  }
};

// Manager: Get Dashboard Statistics
export const getManagerDashboard = async (req, res) => {
  try {
    // 1. Find projects created by this manager
    const projects = await Project.find({
      manager: req.user._id,
    }).select("_id teamMembers");

    // 2. Get project IDs
    const projectIds = projects.map((project) => project._id);

    // 3. Count total employees assigned across these projects
    const employeeIds = [
      ...new Set(
        projects.flatMap((project) =>
          project.teamMembers.map((id) => id.toString())
        )
      ),
    ];

    // 4. Count tasks belonging to this manager's projects
    const totalTasks = await Task.countDocuments({
      project: { $in: projectIds },
    });

    const pendingTasks = await Task.countDocuments({
      project: { $in: projectIds },
      status: "todo",
    });

    const inProgressTasks = await Task.countDocuments({
      project: { $in: projectIds },
      status: "in-progress",
    });

    const completedTasks = await Task.countDocuments({
      project: { $in: projectIds },
      status: "completed",
    });

    return res.status(200).json({
      success: true,
      message: "Manager dashboard fetched successfully",
      dashboard: {
        totalProjects: projects.length,
        totalEmployees: employeeIds.length,
        totalTasks,
        pendingTasks,
        inProgressTasks,
        completedTasks,
      },
    });
  } catch (error) {
    console.error("Manager dashboard error:", error);

    return res.status(500).json({
      success: false,
      message: "Server error while fetching manager dashboard",
    });
  }
};

// Manager: Get All Employees

export const getAvailableEmployees = async (req, res) => {
  try {
    // Find all employees
    const employees = await User.find({
      role: "employee",
    }).select("name email createdAt");

    // Find projects containing these employees
    const projects = await Project.find({
      teamMembers: { $in: employees.map((employee) => employee._id) },
      manager: req.user._id,
    }).select("title teamMembers");

    // Add assigned projects to each employee
    const employeesWithProjects = employees.map((employee) => {
      const assignedProjects = projects.filter((project) =>
        project.teamMembers.some(
          (memberId) => memberId.toString() === employee._id.toString()
        )
      );

      return {
        ...employee.toObject(),
        assignedProjects: assignedProjects.map((project) => ({
          _id: project._id,
          title: project.title,
        })),
      };
    });

    return res.status(200).json({
      success: true,
      count: employeesWithProjects.length,
      message: "Employees fetched successfully",
      employees: employeesWithProjects,
    });
  } catch (error) {
    console.error("Get employees error:", error);

    return res.status(500).json({
      success: false,
      message: "Server error while fetching employees",
    });
  }
};
