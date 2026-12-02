import express from "express";

import {
  createProject,
  getMyProjects,
  getProjectById,
  updateProject,
  deleteProject,
  assignEmployees,
  getMyAssignedProjects,
  getMyProjectById,
  removeEmployee,
} from "../controllers/projectController.js";
import { protect } from "../middleware/authMiddleware.js";
import { authorizeRoles } from "../middleware/roleMiddleware.js";

const router = express.Router();

router.get(
  "/my-projects",
  protect,
  authorizeRoles("employee"),
  getMyAssignedProjects
);

router.post("/", protect, authorizeRoles("manager"), createProject);

router.get("/", protect, authorizeRoles("manager"), getMyProjects);

router.get("/:projectId", protect, authorizeRoles("manager"), getProjectById);

router.put("/:projectId", protect, authorizeRoles("manager"), updateProject);

router.delete("/:projectId", protect, authorizeRoles("manager"), deleteProject);

router.put(
  "/:projectId/team-members",
  protect,
  authorizeRoles("manager"),
  assignEmployees
);

router.get(
  "/employee/:projectId",
  protect,
  authorizeRoles("employee"),
  getMyProjectById
);

router.delete(
  "/:projectId/team-members",
  protect,
  authorizeRoles("manager"),
  removeEmployee
);

export default router;
