import jwt from "jsonwebtoken";
import { User } from "../models/User.js";

export async function authenticate(request, response, next) {
  const authorization = request.headers.authorization;
  const token = authorization?.startsWith("Bearer ") ? authorization.slice(7) : null;

  if (!token) return response.status(401).json({ message: "Authentication is required" });

  try {
    const payload = jwt.verify(token, process.env.JWT_ACCESS_SECRET);
    const user = await User.findById(payload.sub);
    if (!user) return response.status(401).json({ message: "User account no longer exists" });
    request.user = user;
    return next();
  } catch {
    return response.status(401).json({ message: "Your session is invalid or has expired" });
  }
}
