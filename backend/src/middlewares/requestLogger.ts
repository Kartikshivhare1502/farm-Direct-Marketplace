import type { Request, Response, NextFunction } from "express";
import logger from "../utils/logger.js";

/**
 * Middleware to log all incoming requests and their responses
 */
export const requestLogger = (
  req: Request,
  res: Response,
  next: NextFunction,
): void => {
  const startTime = Date.now();

  // Log incoming request
  logger.http("Incoming request", {
    method: req.method,
    path: req.path,
    query: req.query,
    userId: (req as any).user?._id,
    ip: req.ip,
    userAgent: req.get("user-agent"),
  });

  // Log response when finished
  res.on("finish", () => {
    const duration = Date.now() - startTime;
    const logLevel = res.statusCode >= 400 ? "warn" : "http";

    logger[logLevel]("Request completed", {
      method: req.method,
      path: req.path,
      statusCode: res.statusCode,
      duration: `${duration}ms`,
      userId: (req as any).user?._id,
    });
  });

  next();
};
