import { body, validationResult } from "express-validator";
import type { Request, Response, NextFunction } from "express";
import { ValidationError } from "../utils/errors.js";

// Middleware to check validation results
export const validate = (
  req: Request,
  res: Response,
  next: NextFunction,
): void => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    const errorMessages = errors
      .array()
      .map((err) => err.msg)
      .join(", ");
    throw new ValidationError(errorMessages);
  }
  next();
};

// Auth validation rules
export const registerValidation = [
  body("name").trim().notEmpty().withMessage("Name is required"),
  body("email").isEmail().withMessage("Valid email is required"),
  body("password")
    .isLength({ min: 6 })
    .withMessage("Password must be at least 6 characters"),
  body("role")
    .isIn(["FARMER", "TRADER"])
    .withMessage("Role must be FARMER or TRADER"),
  body("phone").trim().notEmpty().withMessage("Phone number is required"),
  body("address.state").trim().notEmpty().withMessage("State is required"),
  body("address.district")
    .trim()
    .notEmpty()
    .withMessage("District is required"),
  body("address.pin").trim().notEmpty().withMessage("PIN code is required"),
  validate,
];

export const loginValidation = [
  body("email").isEmail().withMessage("Valid email is required"),
  body("password").notEmpty().withMessage("Password is required"),
  validate,
];

// Product validation rules
export const createProductValidation = [
  body("name").trim().notEmpty().withMessage("Product name is required"),
  body("description").trim().notEmpty().withMessage("Description is required"),
  body("category").trim().notEmpty().withMessage("Category is required"),
  body("price")
    .isFloat({ min: 0 })
    .withMessage("Price must be a positive number"),
  body("priceUnit")
    .isIn(["per kg", "per quintal", "per nos"])
    .withMessage("Invalid price unit"),
  body("quantity")
    .isInt({ min: 0 })
    .withMessage("Quantity must be a positive integer"),
  validate,
];

export const updateProductValidation = [
  body("name")
    .optional()
    .trim()
    .notEmpty()
    .withMessage("Product name cannot be empty"),
  body("description")
    .optional()
    .trim()
    .notEmpty()
    .withMessage("Description cannot be empty"),
  body("category")
    .optional()
    .trim()
    .notEmpty()
    .withMessage("Category cannot be empty"),
  body("price")
    .optional()
    .isFloat({ min: 0 })
    .withMessage("Price must be a positive number"),
  body("priceUnit")
    .optional()
    .isIn(["per kg", "per quintal", "per nos"])
    .withMessage("Invalid price unit"),
  body("quantity")
    .optional()
    .isInt({ min: 0 })
    .withMessage("Quantity must be a positive integer"),
  validate,
];

// Order validation rules
export const createOrderValidation = [
  body("productId").isMongoId().withMessage("Valid product ID is required"),
  body("quantity").isInt({ min: 1 }).withMessage("Quantity must be at least 1"),
  validate,
];
