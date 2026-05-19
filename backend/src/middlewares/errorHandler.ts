import type { Request, Response, NextFunction } from "express";
import {
  AppError,
  ValidationError,
  ConflictError,
  ServiceUnavailableError,
} from "../utils/errors.js";
import config from "../config/config.js";
import mongoose from "mongoose";
import logger from "../utils/logger.js";

export const errorHandler = (
  err: Error,
  req: Request,
  res: Response,
  next: NextFunction,
): void => {
  // Log error with full context
  logger.error("Error occurred", {
    message: err.message,
    stack: err.stack,
    method: req.method,
    path: req.path,
    query: req.query,
    body: req.body,
    userId: (req as any).user?._id,
    ip: req.ip,
    userAgent: req.get("user-agent"),
  });

  // Handle custom AppError (including ValidationError with field errors)
  if (err instanceof AppError) {
    const response: any = {
      success: false,
      message: err.message,
    };

    // Add field errors for ValidationError
    if (err instanceof ValidationError && err.errors) {
      response.errors = err.errors;
    }

    // Add stack trace in development
    if (config.nodeEnv === "development") {
      response.stack = err.stack;
    }

    res.status(err.statusCode).json(response);
    return;
  }

  // Handle Mongoose validation errors
  if (err instanceof mongoose.Error.ValidationError) {
    const errors = Object.values(err.errors).map((e) => ({
      field: e.path,
      message: e.message,
    }));
    res.status(400).json({
      success: false,
      message: "Validation failed",
      errors,
      ...(config.nodeEnv === "development" && { stack: err.stack }),
    });
    return;
  }

  // Handle Mongoose cast errors (invalid ObjectId)
  if (err instanceof mongoose.Error.CastError) {
    res.status(400).json({
      success: false,
      message: "Invalid ID format",
      ...(config.nodeEnv === "development" && { stack: err.stack }),
    });
    return;
  }

  // Handle duplicate key errors (MongoDB)
  if (err.name === "MongoServerError" && (err as any).code === 11000) {
    const field = Object.keys((err as any).keyPattern)[0];
    const capitalizedField = field
      ? field.charAt(0).toUpperCase() + field.slice(1)
      : "Field";
    res.status(409).json({
      success: false,
      message: `${capitalizedField} already exists`,
      ...(config.nodeEnv === "development" && { stack: err.stack }),
    });
    return;
  }

  // Handle database connection errors
  if (
    err.name === "MongoNetworkError" ||
    err.name === "MongooseServerSelectionError"
  ) {
    logger.error("Database connection error", { error: err.message });
    res.status(503).json({
      success: false,
      message: "Database service unavailable",
      ...(config.nodeEnv === "development" && { stack: err.stack }),
    });
    return;
  }

  // Handle query timeout errors
  if (err.name === "MongooseError" && err.message.includes("timeout")) {
    res.status(504).json({
      success: false,
      message: "Request timeout",
      ...(config.nodeEnv === "development" && { stack: err.stack }),
    });
    return;
  }

  // Handle Multer errors (file upload)
  if (err.name === "MulterError") {
    let message = "File upload error";

    if ((err as any).code === "LIMIT_FILE_SIZE") {
      message = "File size exceeds maximum limit of 5 MB";
    } else if ((err as any).code === "LIMIT_FILE_COUNT") {
      message = "Maximum 5 files allowed";
    } else if ((err as any).code === "LIMIT_UNEXPECTED_FILE") {
      message = "Unexpected file field";
    }

    res.status(400).json({
      success: false,
      message,
      ...(config.nodeEnv === "development" && { stack: err.stack }),
    });
    return;
  }

  // Handle invalid file type errors
  if (err.message && err.message.includes("file type")) {
    res.status(400).json({
      success: false,
      message: err.message,
      ...(config.nodeEnv === "development" && { stack: err.stack }),
    });
    return;
  }

  // Handle JWT errors
  if (err.name === "JsonWebTokenError") {
    res.status(401).json({
      success: false,
      message: "Invalid token",
      ...(config.nodeEnv === "development" && { stack: err.stack }),
    });
    return;
  }

  if (err.name === "TokenExpiredError") {
    res.status(401).json({
      success: false,
      message: "Token expired",
      ...(config.nodeEnv === "development" && { stack: err.stack }),
    });
    return;
  }

  // Default error response
  res.status(500).json({
    success: false,
    message: "Internal server error",
    ...(config.nodeEnv === "development" && {
      error: err.message,
      stack: err.stack,
    }),
  });
};
