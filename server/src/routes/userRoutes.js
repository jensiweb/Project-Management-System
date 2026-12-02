import express from "express";
import { protect } from "../middleware/authMiddleware.js";
import {
  getMyProfile,
  updateMyProfile,
  getEmployeeDashboard,
  getManagerDashboard,
  getAvailableEmployees,
} from "../controllers/userController.js";
import { authorizeRoles } from "../middleware/roleMiddleware.js";

const router = express.Router();

// Get logged-in user profile
router.get(
  "/profile",
  protect,
  authorizeRoles("employee", "manager"),
  getMyProfile
);

router.put(
  "/profile",
  protect,
  authorizeRoles("employee", "manager"),
  updateMyProfile
);

router.get(
  "/employee/dashboard",
  protect,
  authorizeRoles("employee"),
  getEmployeeDashboard
);

router.get(
  "/manager/dashboard",
  protect,
  authorizeRoles("manager"),
  getManagerDashboard
);

router.get(
  "/employees",
  protect,
  authorizeRoles("manager"),
  getAvailableEmployees
);

export default router;
