import type { Request, Response, NextFunction } from "express";
import { verifyToken } from "../utils/jwt.js";
import User from "../models/User.js";
import { UnauthorizedError } from "../utils/errors.js";

export const authenticate = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      throw new UnauthorizedError("Authentication required");
    }

    const token = authHeader.replace("Bearer ", "");

    const decoded = verifyToken(token);
    const user = await User.findById(decoded.userId).select("-password");

    if (!user) {
      throw new UnauthorizedError("User not found");
    }

    req.user = user;
    next();
  } catch (error) {
    // Pass JWT errors to error handler (will be caught by errorHandler middleware)
    next(error);
  }
};
