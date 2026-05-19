import type { Request, Response, NextFunction } from "express";
import Product from "../models/Product.js";
import {
  ValidationError,
  NotFoundError,
  UnauthorizedError,
  ForbiddenError,
} from "../utils/errors.js";

export const createProduct = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    if (!req.user) {
      throw new UnauthorizedError("User not authenticated");
    }

    const { name, description, category, price, priceUnit, quantity } =
      req.body;

    // Get uploaded file paths (without leading slash for proper URL construction)
    const images = req.files
      ? (req.files as Express.Multer.File[]).map(
          (file) => `uploads/products/${file.filename}`,
        )
      : [];

    const product = await Product.create({
      farmerId: req.user._id,
      name,
      description,
      category,
      images,
      price,
      priceUnit,
      quantity,
      status: "PENDING",
    });

    res.status(201).json({
      success: true,
      message: "Product created successfully",
      data: { product },
    });
  } catch (error) {
    next(error);
  }
};

export const getProducts = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const skip = (page - 1) * limit;

    // Only show approved products
    const products = await Product.find({ status: "APPROVED" })
      .populate("farmerId", "name phone address")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const total = await Product.countDocuments({ status: "APPROVED" });

    res.status(200).json({
      success: true,
      data: {
        products,
        pagination: {
          page,
          limit,
          total,
          pages: Math.ceil(total / limit),
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

export const getProductById = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const product = await Product.findById(req.params.id).populate(
      "farmerId",
      "name phone address email",
    );

    if (!product) {
      throw new NotFoundError("Product");
    }

    res.status(200).json({
      success: true,
      data: { product },
    });
  } catch (error) {
    next(error);
  }
};

export const getMyProducts = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    if (!req.user) {
      throw new UnauthorizedError("User not authenticated");
    }

    const products = await Product.find({ farmerId: req.user._id }).sort({
      createdAt: -1,
    });

    res.status(200).json({
      success: true,
      data: { products },
    });
  } catch (error) {
    next(error);
  }
};

export const updateProduct = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    if (!req.user) {
      throw new UnauthorizedError("User not authenticated");
    }

    const product = await Product.findById(req.params.id);

    if (!product) {
      throw new NotFoundError("Product");
    }

    // Check if user owns the product
    if (product.farmerId.toString() !== req.user._id?.toString()) {
      throw new ForbiddenError("You can only update your own products");
    }

    const { name, description, category, price, priceUnit, quantity } =
      req.body;

    // Update fields
    if (name) product.name = name;
    if (description) product.description = description;
    if (category) product.category = category;
    if (price) product.price = price;
    if (priceUnit) product.priceUnit = priceUnit;
    if (quantity !== undefined) product.quantity = quantity;

    // Handle new images if uploaded
    if (req.files && (req.files as Express.Multer.File[]).length > 0) {
      const newImages = (req.files as Express.Multer.File[]).map(
        (file) => `uploads/products/${file.filename}`,
      );
      product.images = newImages;
    }

    // Reset status to PENDING if product was previously approved
    if (product.status === "APPROVED") {
      product.status = "PENDING";
    }

    await product.save();

    res.status(200).json({
      success: true,
      message: "Product updated successfully",
      data: { product },
    });
  } catch (error) {
    next(error);
  }
};
