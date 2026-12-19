import express from "express";
import {
  register,
  login,
  changePassword,
  forgotPassword,
  verifyRegisterOTP,
  verifyLoginOTP,
} from "../controllers/authController.js";
import { protect } from "../middleware/authMiddleware.js";
import { logout } from "../controllers/authController.js";
import { getMe } from "../controllers/authController.js";

const router = express.Router();

router.post("/register", register);
router.post("/verify-register-otp", verifyRegisterOTP);
router.post("/login", login);
router.post("/verify-login-otp", verifyLoginOTP);
router.put("/change-password", protect, changePassword);
router.post("/forgot-password", forgotPassword);
router.post("/logout", logout);
router.get("/me", protect, getMe);
export default router;
