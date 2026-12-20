import bcrypt from "bcryptjs";
import User from "../models/User.js";
import jwt from "jsonwebtoken";
import crypto from "crypto";
import nodemailer from "nodemailer";
import OTP from "../models/OTP.js";

const escapeHtml = (value = "") =>
  String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

const buildOtpEmailHtml = ({
  badge,
  title,
  recipientName,
  description,
  otp,
  securityNote,
}) => `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(title)}</title>
</head>
<body style="margin:0;padding:0;background-color:#f4f7f6;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#1f2937;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#f4f7f6;padding:32px 16px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:520px;background-color:#ffffff;border-radius:16px;overflow:hidden;border:1px solid #e5e7eb;box-shadow:0 4px 16px rgba(4,68,52,0.08);">
          <!-- Header -->
          <tr>
            <td style="background-color:#044434;padding:24px 32px;text-align:left;">
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0">
                <tr>
                  <td>
                    <span style="display:inline-block;background-color:#10b981;color:#ffffff;font-weight:700;font-size:13px;padding:4px 10px;border-radius:6px;letter-spacing:0.4px;">
                      ProjectPro
                    </span>
                    <div style="color:#a7f3d0;font-size:11px;margin-top:6px;letter-spacing:0.5px;text-transform:uppercase;">
                      Management System
                    </div>
                  </td>
                  <td align="right" valign="middle">
                    <span style="display:inline-block;background-color:rgba(16,185,129,0.18);color:#ecfdf5;border:1px solid rgba(167,243,208,0.35);font-size:11px;font-weight:600;padding:5px 12px;border-radius:999px;">
                      ${escapeHtml(badge)}
                    </span>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Body -->
          <tr>
            <td style="padding:32px;">
              <h1 style="margin:0 0 12px;font-size:22px;font-weight:700;color:#111827;">
                ${escapeHtml(title)}
              </h1>
              <p style="margin:0 0 16px;font-size:14px;line-height:1.6;color:#4b5563;">
                Hi <strong style="color:#111827;">${escapeHtml(recipientName)}</strong>,
              </p>
              <p style="margin:0 0 24px;font-size:14px;line-height:1.6;color:#4b5563;">
                ${escapeHtml(description)}
              </p>

              <!-- OTP Box -->
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin:0 0 24px;">
                <tr>
                  <td align="center" style="background-color:#ecfdf5;border:1.5px dashed #10b981;border-radius:12px;padding:20px 16px;">
                    <div style="font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:1.2px;color:#047857;margin-bottom:8px;">
                      Your Verification Code
                    </div>
                    <div style="font-size:34px;font-weight:800;letter-spacing:8px;color:#044434;font-family:'Courier New',Courier,monospace;">
                      ${escapeHtml(otp)}
                    </div>
                  </td>
                </tr>
              </table>

              <p style="margin:0 0 12px;font-size:13px;line-height:1.5;color:#6b7280;text-align:center;">
                This OTP is valid for <strong style="color:#044434;">5 minutes</strong>. Please do not share it with anyone.
              </p>

              <hr style="border:none;border-top:1px solid #f3f4f6;margin:24px 0 16px;" />

              <p style="margin:0;font-size:12px;line-height:1.6;color:#9ca3af;">
                ${escapeHtml(securityNote)}
              </p>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="background-color:#f9fafb;padding:16px 32px;border-top:1px solid #f3f4f6;text-align:center;">
              <p style="margin:0;font-size:11px;color:#9ca3af;letter-spacing:0.6px;text-transform:uppercase;">
                ProjectPro &bull; Plan &bull; Track &bull; Achieve
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>
`;

export const register = async (req, res) => {
  try {
    const { name, email, password, confirmPassword } = req.body;

    if (!name || !email || !password || !confirmPassword) {
      return res.status(400).json({
        success: false,
        message: "All fields are required",
      });
    }

    const normalizedName = name.trim();
    const normalizedEmail = email.trim().toLowerCase();

    if (normalizedName.length < 2) {
      return res.status(400).json({
        success: false,
        message: "Name must be at least 2 characters",
      });
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(normalizedEmail)) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid email",
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        success: false,
        message: "Password must be at least 8 characters",
      });
    }

    if (password !== confirmPassword) {
      return res.status(400).json({
        success: false,
        message: "Passwords do not match",
      });
    }

    const existingUser = await User.findOne({
      email: normalizedEmail,
    });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "Email already registered",
      });
    }

    // Hash password
    const passwordHash = await bcrypt.hash(password, 12);

    // Generate 6-digit OTP
    const otp = crypto.randomInt(100000, 1000000).toString();

    // Hash OTP
    const otpHash = crypto.createHash("sha256").update(otp).digest("hex");

    // Remove previous registration OTP
    await OTP.deleteMany({
      email: normalizedEmail,
      purpose: "register",
    });

    // Save OTP and registration details
    await OTP.create({
      name: normalizedName,
      email: normalizedEmail,
      passwordHash,
      otpHash,
      purpose: "register",
      expiresAt: new Date(Date.now() + 5 * 60 * 1000),
    });

    // Configure email transporter
    const transporter = nodemailer.createTransport({
      host: "smtp.gmail.com",
      port: 465,
      secure: true,
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
      tls: {
        rejectUnauthorized: false,
      },
    });

    try {
      await transporter.sendMail({
        from: process.env.EMAIL_USER,
        to: normalizedEmail,
        subject: "Registration OTP Verification",
        html: buildOtpEmailHtml({
          badge: "Registration",
          title: "Verify Your Email",
          recipientName: normalizedName,
          description:
            "Thank you for creating a ProjectPro account. Enter the verification code below to complete your registration.",
          otp,
          securityNote:
            "If you did not attempt to create an account with this email address, you can safely ignore this message.",
        }),
      });
    } catch (emailError) {
      await OTP.deleteMany({
        email: normalizedEmail,
        purpose: "register",
      });

      throw emailError;
    }

    return res.status(200).json({
      success: true,
      message: "OTP sent to your email. Please verify your email.",
    });
  } catch (error) {
    console.error("Registration OTP error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to send registration OTP",
    });
  }
};

export const verifyRegisterOTP = async (req, res) => {
  try {
    const { email, otp } = req.body;

    if (!email || !otp) {
      return res.status(400).json({
        success: false,
        message: "Email and OTP are required",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    // Find registration OTP
    const otpRecord = await OTP.findOne({
      email: normalizedEmail,
      purpose: "register",
    });

    if (!otpRecord) {
      return res.status(400).json({
        success: false,
        message: "OTP not found. Please register again.",
      });
    }

    // Check OTP expiry
    if (otpRecord.expiresAt < new Date()) {
      await OTP.deleteOne({ _id: otpRecord._id });

      return res.status(400).json({
        success: false,
        message: "OTP expired. Please register again.",
      });
    }

    // Check maximum attempts
    if (otpRecord.attempts >= 5) {
      await OTP.deleteOne({ _id: otpRecord._id });

      return res.status(400).json({
        success: false,
        message: "Too many incorrect attempts. Please register again.",
      });
    }

    // Hash entered OTP
    const enteredOtpHash = crypto
      .createHash("sha256")
      .update(otp.toString())
      .digest("hex");

    // Compare OTP hashes
    if (enteredOtpHash !== otpRecord.otpHash) {
      otpRecord.attempts += 1;
      await otpRecord.save();

      return res.status(400).json({
        success: false,
        message: "Invalid OTP",
      });
    }

    // Check whether email is already registered
    const existingUser = await User.findOne({
      email: normalizedEmail,
    });

    if (existingUser) {
      await OTP.deleteOne({ _id: otpRecord._id });

      return res.status(409).json({
        success: false,
        message: "Email already registered",
      });
    }

    // Create user after successful verification
    const user = await User.create({
      name: otpRecord.name,
      email: otpRecord.email,
      password: otpRecord.passwordHash,
    });

    // Delete OTP after successful registration
    await OTP.deleteOne({ _id: otpRecord._id });

    return res.status(201).json({
      success: true,
      message: "Email verified and registration successful",
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    console.error("OTP verification error:", error);

    return res.status(500).json({
      success: false,
      message: "OTP verification failed",
    });
  }
};

export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // 1. Validate input
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required",
      });
    }

    // 2. Normalize email
    const normalizedEmail = email.trim().toLowerCase();

    // 3. Find user
    const user = await User.findOne({
      email: normalizedEmail,
    }).select("+password");

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    // 4. Verify password
    const isPasswordValid = await bcrypt.compare(password, user.password);

    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    // 5. Generate 6-digit OTP
    const otp = crypto.randomInt(100000, 1000000).toString();

    // 6. Hash OTP
    const otpHash = crypto.createHash("sha256").update(otp).digest("hex");

    // 7. Delete previous login OTP
    await OTP.deleteMany({
      email: normalizedEmail,
      purpose: "login",
    });

    // 8. Save new OTP
    await OTP.create({
      email: normalizedEmail,
      otpHash,
      purpose: "login",
      expiresAt: new Date(Date.now() + 5 * 60 * 1000),
    });

    // 9. Configure email transporter
    const transporter = nodemailer.createTransport({
      host: "smtp.gmail.com",
      port: 465,
      secure: true,
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
      tls: {
        rejectUnauthorized: false,
      },
    });

    // 10. Send OTP email
    try {
      await transporter.sendMail({
        from: process.env.EMAIL_USER,
        to: normalizedEmail,
        subject: "Login OTP Verification",
        html: buildOtpEmailHtml({
          badge: "Login Security",
          title: "Login Verification",
          recipientName: user.name || "User",
          description:
            "We received a sign-in request for your ProjectPro account. Enter the verification code below to continue.",
          otp,
          securityNote:
            "If you did not attempt to sign in, please ignore this email and consider changing your password.",
        }),
      });
    } catch (emailError) {
      await OTP.deleteMany({
        email: normalizedEmail,
        purpose: "login",
      });

      throw emailError;
    }

    return res.status(200).json({
      success: true,
      message: "Login OTP sent to your email. Please verify.",
    });
  } catch (error) {
    console.error("Login OTP error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to send login OTP",
    });
  }
};

export const verifyLoginOTP = async (req, res) => {
  try {
    const { email, otp } = req.body;

    if (!email || !otp) {
      return res.status(400).json({
        success: false,
        message: "Email and OTP are required",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    // 1. Find login OTP
    const otpRecord = await OTP.findOne({
      email: normalizedEmail,
      purpose: "login",
    });

    if (!otpRecord) {
      return res.status(400).json({
        success: false,
        message: "OTP not found. Please login again.",
      });
    }

    // 2. Check expiry
    if (otpRecord.expiresAt < new Date()) {
      await OTP.deleteOne({ _id: otpRecord._id });

      return res.status(400).json({
        success: false,
        message: "OTP expired. Please login again.",
      });
    }

    // 3. Check attempts
    if (otpRecord.attempts >= 5) {
      await OTP.deleteOne({ _id: otpRecord._id });

      return res.status(400).json({
        success: false,
        message: "Too many incorrect attempts. Please login again.",
      });
    }

    // 4. Hash entered OTP
    const enteredOtpHash = crypto
      .createHash("sha256")
      .update(otp.toString())
      .digest("hex");

    // 5. Compare OTP
    if (enteredOtpHash !== otpRecord.otpHash) {
      otpRecord.attempts += 1;
      await otpRecord.save();

      return res.status(400).json({
        success: false,
        message: "Invalid OTP",
      });
    }

    // 6. Find user
    const user = await User.findOne({
      email: normalizedEmail,
    });

    if (!user) {
      await OTP.deleteOne({ _id: otpRecord._id });

      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    // 7. Check JWT secret
    if (!process.env.JWT_ACCESS_SECRET) {
      throw new Error("JWT_ACCESS_SECRET is not configured");
    }

    // 8. Generate JWT
    const token = jwt.sign(
      {
        id: user._id.toString(),
        role: user.role,
      },
      process.env.JWT_ACCESS_SECRET,
      {
        expiresIn: process.env.JWT_ACCESS_EXPIRES_IN || "1d",
      }
    );

    // 9. Set login cookie
    res.cookie("token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
      maxAge: 24 * 60 * 60 * 1000,
    });

    // 10. Delete OTP
    await OTP.deleteOne({ _id: otpRecord._id });

    return res.status(200).json({
      success: true,
      message: "Login successful",
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    console.error("Login OTP verification error:", error);

    return res.status(500).json({
      success: false,
      message: "OTP verification failed",
    });
  }
};

export const changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword, confirmPassword } = req.body;

    // 1. Validate required fields
    if (!currentPassword || !newPassword || !confirmPassword) {
      return res.status(400).json({
        success: false,
        message: "All fields are required",
      });
    }

    // 2. Validate new password length
    if (newPassword.length < 8) {
      return res.status(400).json({
        success: false,
        message: "New password must be at least 8 characters",
      });
    }

    // 3. Check password confirmation
    if (newPassword !== confirmPassword) {
      return res.status(400).json({
        success: false,
        message: "New passwords do not match",
      });
    }

    // 4. Prevent reusing current password
    if (currentPassword === newPassword) {
      return res.status(400).json({
        success: false,
        message: "New password must be different",
      });
    }

    // 5. Find logged-in user
    const user = await User.findById(req.user._id).select("+password");

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    // 6. Verify current password
    const isPasswordValid = await bcrypt.compare(
      currentPassword,
      user.password
    );

    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: "Current password is incorrect",
      });
    }

    // 7. Hash new password
    user.password = await bcrypt.hash(newPassword, 12);

    // 8. Save updated password
    await user.save();

    return res.status(200).json({
      success: true,
      message: "Password changed successfully",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
};

export const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;

    // 1. Validate email
    if (!email || typeof email !== "string") {
      return res.status(400).json({
        success: false,
        message: "Valid email is required",
      });
    }

    // 2. Normalize email
    const normalizedEmail = email.trim().toLowerCase();

    // 3. Find user
    const user = await User.findOne({
      email: normalizedEmail,
    }).select("+resetPasswordToken +resetPasswordExpires");

    // Do not reveal whether an account exists
    const response = {
      success: true,
      message: "If the account exists, a password reset link has been sent.",
    };

    if (!user) {
      return res.status(200).json(response);
    }

    // 4. Generate secure reset token
    const resetToken = crypto.randomBytes(32).toString("hex");

    // 5. Hash token before storing in MongoDB
    const hashedToken = crypto
      .createHash("sha256")
      .update(resetToken)
      .digest("hex");

    // 6. Save token and expiry (15 minutes)
    user.resetPasswordToken = hashedToken;
    user.resetPasswordExpires = Date.now() + 15 * 60 * 1000;

    await user.save();

    // 7. Create reset link
    const resetLink = `${process.env.CLIENT_URL}/reset-password/${resetToken}`;

    // 8. Configure email transporter
    const transporter = nodemailer.createTransport({
      host: "smtp.gmail.com",
      port: 465,
      secure: true,

      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },

      tls: {
        rejectUnauthorized: false,
      },
    });

    // 9. Send reset email
    await transporter.sendMail({
      from: process.env.EMAIL_USER,
      to: user.email,
      subject: "Password Reset Request",
      html: `
        <h2>Reset Your Password</h2>
        <p>You requested to reset your password.</p>
        <p>This link expires in 15 minutes.</p>
        <a href="${resetLink}">Reset Password</a>
        <p>If you did not request this, ignore this email.</p>
      `,
    });

    return res.status(200).json(response);
  } catch (error) {
    console.error("Forgot password error:", error);

    return res.status(500).json({
      success: false,
      message: error.message || "Unable to process password reset request",
    });
  }
};

export const logout = async (req, res) => {
  try {
    res.clearCookie("token", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
    });

    return res.status(200).json({
      success: true,
      message: "Logout successful",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

// Get currently logged-in user
export const getMe = async (req, res) => {
  try {
    return res.status(200).json({
      success: true,
      user: {
        id: req.user._id,
        name: req.user.name,
        email: req.user.email,
        role: req.user.role,
      },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};
