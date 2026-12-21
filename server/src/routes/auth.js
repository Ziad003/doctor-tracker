import jwt from "jsonwebtoken";
import { Router } from "express";
import { z } from "zod";
import { authenticate } from "../middleware/authenticate.js";
import { User } from "../models/User.js";

const router = Router();
const registrationSchema = z.object({ name: z.string().trim().min(2).max(80), email: z.email(), password: z.string().min(8).max(72) });
const loginSchema = z.object({ email: z.email(), password: z.string().min(1).max(72) });

function createAccessToken(user) {
  return jwt.sign({ role: user.role }, process.env.JWT_ACCESS_SECRET, { subject: user.id, expiresIn: process.env.JWT_ACCESS_EXPIRES_IN || "15m" });
}

function safeUser(user) {
  return { id: user.id, name: user.name, email: user.email, role: user.role };
}

router.post("/register", async (request, response, next) => {
  try {
    const input = registrationSchema.parse(request.body);
    const existing = await User.exists({ email: input.email.toLowerCase() });
    if (existing) return response.status(409).json({ message: "An account already exists for this email" });
    const user = await User.create(input);
    return response.status(201).json({ user: safeUser(user), accessToken: createAccessToken(user) });
  } catch (error) {
    if (error instanceof z.ZodError) return response.status(400).json({ message: "Invalid registration data", issues: error.issues });
    return next(error);
  }
});

router.post("/login", async (request, response, next) => {
  try {
    const input = loginSchema.parse(request.body);
    const user = await User.findOne({ email: input.email.toLowerCase() }).select("+password");
    if (!user || !(await user.matchesPassword(input.password))) return response.status(401).json({ message: "Invalid email or password" });
    return response.json({ user: safeUser(user), accessToken: createAccessToken(user) });
  } catch (error) {
    if (error instanceof z.ZodError) return response.status(400).json({ message: "Invalid login data", issues: error.issues });
    return next(error);
  }
});

router.get("/me", authenticate, (request, response) => response.json({ user: safeUser(request.user) }));

export default router;
