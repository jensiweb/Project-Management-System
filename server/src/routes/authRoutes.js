import express from "express";
import {
  register,
  login,
  changePassword,
  forgotPassword,
} from "../controllers/authController.js";
import rateLimit from "express-rate-limit";
import { protect } from "../middleware/authMiddleware.js";
import { logout } from "../controllers/authController.js";
import { getMe } from "../controllers/authController.js";

const router = express.Router();

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  limit: 5, // Maximum 5 requests
  message: {
    success: false,
    message: "Too many login attempts. Please try again after 15 minutes.",
  },
  standardHeaders: "draft-8",
  legacyHeaders: false,
});

router.post("/register", register);
router.post("/login", loginLimiter, login);
router.put("/change-password", protect, changePassword);
router.post("/forgot-password", forgotPassword);
router.post("/logout", logout);
router.get("/me", protect, getMe);

export default router;
