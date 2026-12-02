import jwt from "jsonwebtoken";
import User from "../models/User.js";

export const protect = async (req, res, next) => {
  try {
    const token = req.cookies?.token;
    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Not authorized. Token missing",
      });
    }

    // Verify token
    const decoded = jwt.verify(token, process.env.JWT_ACCESS_SECRET);

    if (!decoded.id) {
      return res.status(401).json({
        success: false,
        message:
          "Token is missing user id. Please log in again to get a new token.",
      });
    }

    // Find user in database
    const user = await User.findById(decoded.id).select("-password");

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "User not found",
      });
    }

    // Attach user to request
    req.user = user;

    next();
  } catch (error) {
    console.error("Auth Middleware Error:", error.name, error.message);
    return res.status(401).json({
      success: false,
      message: "Invalid or expired token",
    });
  }
};
