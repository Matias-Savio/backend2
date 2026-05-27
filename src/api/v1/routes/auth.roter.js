import { Router } from "express";
import passport from "passport";
import { generateTokens, verifyRefreshToken } from "../../../utils/jwt.js";
import { comparePassword } from "../../../utils/auth.js";
import { validateLogin } from "../../../middleware/validator.middleware.js";
import { registerGuard } from "../../../middleware/auth.middleware.js";
import userModel from "../models/user.model.js";
import { env } from "../../../config/env.js";
const router = Router();

router.post("/register", registerGuard, (req, res) => {
  res.status(201).json({
    message: "Usuario registrado correctamente",
    user: req.user,
  });
});

// PASSORT GITHUB
router.get(
  "/github",
  passport.authenticate("github", { scope: ["user:email"] }),
);

router.get(
  "/github/callback",
  passport.authenticate("github", { failureRedirect: "/login" }),
  (req, res) => {
    res.redirect("/api/users/profile");
  },
);

// LOGIN
router.post("/login", validateLogin, async (req, res) => {
  const { email, password } = req.body;
  try {
    const user = await userModel.findOne({ email });
    const isValidPassword = await comparePassword(password, user.password);

    if (!user || !isValidPassword)
      return res.status(401).json({ message: "Email o passowod invalidos" });
    // TOKENS
    const { accessToken, refreshToken } = generateTokens(user);
    req.session.user = {
      id: user._id,
      email: user.email,
    };

    const isMobile = req.body.client === "mobile";
    if (isMobile) {
      return res.status(200).json({
        message: "Login exitoso (Mobile)",
        accessToken,
        refreshToken,
        user: req.session.user,
      });
    }

    res.cookie("authToken", accessToken, {
      httpOnly: true,
      secure: env.mode === "production",
      sameSite: "lax",
      maxAge: 60 * 60 * 1000,
    });
    res.cookie("refreshToken", refreshToken, {
      httpOnly: true,
      secure: env.mode === "production",
      sameSite: "lax", //'strict'
      maxAge: 7 * 24 * 60 * 1000,
    });
    //

    res.status(200).json({
      message: "Sesion iniciada",
      accessToken,
      refreshToken,
      user: req.session.user,
    });
  } catch (error) {
    res
      .status(500)
      .json({ message: "Error interno del servidor", error: error.message });
  }
});

// Refresh token
router.post("/refresh", async (req, res) => {
  const token = req.cookies?.refreshToken || req.body?.refreshToken;

  if (!token) return res.status(401).json({ message: "No hay refreshToken" });

  try {
    const decoded = verifyRefreshToken(token);

    const user = await userModel.findById(decoded.id || decoded._id);

    if (!user) return res.status(401).json({ message: "No hay usuario" });

    // Aca generamos el nuevo token

    const { accessToken } = generateTokens(user);

    const isMobile = req.body?.client === "mobile";
    if (isMobile) return res.status(200).json({ accessToken });

    // MODO WEB
    res.cookie("authToken", accessToken, {
      httpOnly: true,
      secure: env.mode === "production",
      sameSite: "lax",
      maxAge: 60 * 60 * 1000,
    });

    res.status(200).json({ message: " Sesion renovada correctamente" });
  } catch (error) {
    res.status(403).json({ message: "Refresh token inválido o expirado." });
  }
});

// Logout
router.post("/logout", async (req, res) => {
  req.session.destroy((err) => {
    if (err) return res.status(500).json({ message: "Error al cerrar sesion" });
    res.clearCookie("connect.sid");
    res.clearCookie("refreshToken");
    res.clearCookie("authToken");
    res.clearCookie("accessToken");
    res.status(200).json({ message: "Sesion cerrada" });
  });
});

export default router;
