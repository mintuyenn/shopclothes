import express from "express";
import passport from "passport";
import { forgotPassword, resetPassword } from "../controllers/otpController.js";
import {
  register,
  login,
  checkEmailExists,
  changePassword,
  deleteAccount,
} from "../controllers/authController.js";
import { protect } from "../middleware/authMiddleware.js";
import { getProfile } from "../controllers/userController.js";
import { env } from "../config/env.js";
import jwt from "jsonwebtoken";

const router = express.Router();

const requireGoogleOAuth = (_req, res, next) => {
  if (!env.googleClientId || !env.googleClientSecret) {
    return res.status(503).json({ message: "Google OAuth is not configured" });
  }

  next();
};

router.post("/register", register);
router.post("/login", login);
router.post("/check-email", checkEmailExists);
router.post("/forgot-password", forgotPassword);
router.post("/reset-password", resetPassword);
router.get("/profile", protect, getProfile);
router.put("/change-password", protect, changePassword);
router.delete("/delete-account", protect, deleteAccount);

router.get(
  "/google",
  requireGoogleOAuth,
  passport.authenticate("google", { scope: ["profile", "email"] }),
);

router.get(
  "/google/callback",
  requireGoogleOAuth,
  passport.authenticate("google", {
    session: false,
    failureRedirect: "/login-fail",
  }),
  (req, res) => {
    const user = req.user;
    const token = jwt.sign(
      { id: user._id, role: user.role },
      env.jwtSecret,
      { expiresIn: "7d" },
    );

    res.redirect(`${env.frontendUrl}/login-success?token=${token}`);
  },
);

export default router;
