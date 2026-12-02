import express from "express";

import {
  createTask,
  getProjectTasks,
  getMyTasks,
  updateTask,
  deleteTask,
  getTaskById,
} from "../controllers/taskController.js";

import { protect } from "../middleware/authMiddleware.js";
import { authorizeRoles } from "../middleware/roleMiddleware.js";

const router = express.Router();

router.post(
  "/projects/:projectId",
  protect,
  authorizeRoles("manager"),
  createTask
);

router.get(
  "/projects/:projectId",
  protect,
  authorizeRoles("manager"),
  getProjectTasks
);

router.get("/my-tasks", protect, authorizeRoles("employee"), getMyTasks);

router.put(
  "/:taskId",
  protect,
  authorizeRoles("manager", "employee"),
  updateTask
);

router.delete("/:taskId", protect, authorizeRoles("manager"), deleteTask);

router.get("/:taskId", protect, authorizeRoles("manager"), getTaskById);

export default router;
