import winston from "winston";
import DailyRotateFile from "winston-daily-rotate-file";
import config from "../config/config.js";

// Define log levels
const levels = {
  error: 0,
  warn: 1,
  info: 2,
  http: 3,
  debug: 4,
};

// Define colors for each level
const colors = {
  error: "red",
  warn: "yellow",
  info: "green",
  http: "magenta",
  debug: "blue",
};

// Tell winston about our colors
winston.addColors(colors);

// Determine log level based on environment
const logLevel =
  process.env.LOG_LEVEL || (config.nodeEnv === "production" ? "info" : "debug");

// Define log format
const logFormat = winston.format.combine(
  winston.format.timestamp({ format: "YYYY-MM-DD HH:mm:ss" }),
  winston.format.errors({ stack: true }),
  winston.format.splat(),
  winston.format.json(),
);

// Console format with colors for development
const consoleFormat = winston.format.combine(
  winston.format.colorize({ all: true }),
  winston.format.timestamp({ format: "YYYY-MM-DD HH:mm:ss" }),
  winston.format.printf(
    (info) =>
      `${info.timestamp} [${info.level}]: ${info.message}${info.stack ? "\n" + info.stack : ""}`,
  ),
);

// Create transports array
const transports: winston.transport[] = [];

// Console transport (always enabled)
transports.push(
  new winston.transports.Console({
    format: config.nodeEnv === "production" ? logFormat : consoleFormat,
  }),
);

// File transports (production only)
if (config.nodeEnv === "production") {
  const logDir = process.env.LOG_DIR || "logs";

  // Error log file
  transports.push(
    new DailyRotateFile({
      filename: `${logDir}/error-%DATE%.log`,
      datePattern: "YYYY-MM-DD",
      level: "error",
      maxSize: "10m",
      maxFiles: "10",
      format: logFormat,
    }),
  );

  // Combined log file
  transports.push(
    new DailyRotateFile({
      filename: `${logDir}/combined-%DATE%.log`,
      datePattern: "YYYY-MM-DD",
      maxSize: "10m",
      maxFiles: "10",
      format: logFormat,
    }),
  );
}

// Sensitive fields to mask
const sensitiveFields = [
  "password",
  "token",
  "authorization",
  "jwt",
  "secret",
  "apiKey",
  "accessToken",
  "refreshToken",
];

/**
 * Recursively mask sensitive data in objects
 */
export function maskSensitiveData(data: any): any {
  if (data === null || data === undefined) {
    return data;
  }

  // Handle arrays
  if (Array.isArray(data)) {
    return data.map((item) => maskSensitiveData(item));
  }

  // Handle objects
  if (typeof data === "object") {
    const masked: any = {};
    for (const key in data) {
      if (data.hasOwnProperty(key)) {
        // Check if field should be masked
        const lowerKey = key.toLowerCase();
        const shouldMask = sensitiveFields.some((field) =>
          lowerKey.includes(field.toLowerCase()),
        );

        if (shouldMask) {
          masked[key] = "***REDACTED***";
        } else {
          masked[key] = maskSensitiveData(data[key]);
        }
      }
    }
    return masked;
  }

  // Return primitive values as-is
  return data;
}

// Create custom format that masks sensitive data
const maskingFormat = winston.format((info) => {
  if (info.meta) {
    info.meta = maskSensitiveData(info.meta);
  }
  if (info.data) {
    info.data = maskSensitiveData(info.data);
  }
  return info;
});

// Create the logger
const logger = winston.createLogger({
  level: logLevel,
  levels,
  format: winston.format.combine(maskingFormat(), logFormat),
  transports,
  exitOnError: false,
});

export default logger;
