import type { Request, Response, NextFunction } from "express";
import mongoose from "mongoose";
import Order from "../models/Order.js";
import Product, { type IProduct } from "../models/Product.js";
import {
  ValidationError,
  NotFoundError,
  UnauthorizedError,
} from "../utils/errors.js";

export const createOrder = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    if (!req.user) {
      throw new UnauthorizedError("User not authenticated");
    }

    const { productId, quantity } = req.body;

    // Find product
    const product = await Product.findById(productId);

    if (!product) {
      throw new NotFoundError("Product");
    }

    // Check if product is approved
    if (product.status !== "APPROVED") {
      throw new ValidationError("Product is not approved for purchase");
    }

    // Check if sufficient quantity available
    if (product.quantity < quantity) {
      throw new ValidationError(
        `Insufficient quantity. Only ${product.quantity} available`,
      );
    }

    // Calculate total amount
    const totalAmount = product.price * quantity;

    // Create order
    const order = await Order.create({
      productId: product._id,
      farmerId: product.farmerId,
      traderId: req.user._id,
      quantity,
      totalAmount,
      status: "PENDING",
    });

    // Populate order details
    const populatedOrder = await Order.findById(order._id)
      .populate("productId", "name price priceUnit images")
      .populate("farmerId", "name phone address email")
      .populate("traderId", "name phone address email");

    res.status(201).json({
      success: true,
      message: "Order placed successfully",
      data: { order: populatedOrder },
    });
  } catch (error) {
    next(error);
  }
};

export const getPlacedOrders = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    if (!req.user) {
      throw new UnauthorizedError("User not authenticated");
    }

    const orders = await Order.find({ traderId: req.user._id })
      .populate("productId", "name price priceUnit images")
      .populate("farmerId", "name phone address email")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      data: { orders },
    });
  } catch (error) {
    next(error);
  }
};

export const getReceivedOrders = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    if (!req.user) {
      throw new UnauthorizedError("User not authenticated");
    }

    const orders = await Order.find({ farmerId: req.user._id })
      .populate("productId", "name price priceUnit images")
      .populate("traderId", "name phone address email")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      data: { orders },
    });
  } catch (error) {
    next(error);
  }
};

export const acceptOrder = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    if (!req.user) {
      throw new UnauthorizedError("User not authenticated");
    }

    const { id } = req.params;
    const farmerId = req.user._id as mongoose.Types.ObjectId;

    // Find order and populate product to check ownership
    const order = await Order.findById(id).populate("productId");

    if (!order) {
      throw new NotFoundError("Order");
    }

    // Verify farmer owns the product
    const product = order.productId as any;
    if (
      (product.farmerId as mongoose.Types.ObjectId).toString() !==
      farmerId.toString()
    ) {
      throw new UnauthorizedError(
        "You can only accept orders for your own products",
      );
    }

    // Verify order is in PENDING status
    if (order.status !== "PENDING") {
      throw new ValidationError(
        `Cannot accept order with status ${order.status}`,
      );
    }

    // Update status to CONFIRMED
    order.status = "CONFIRMED";
    await order.save();

    // Populate for response
    const populatedOrder = await Order.findById(order._id)
      .populate("productId", "name price priceUnit images")
      .populate("farmerId", "name phone address email")
      .populate("traderId", "name phone address email");

    res.status(200).json({
      success: true,
      message: "Order accepted successfully",
      data: { order: populatedOrder },
    });
  } catch (error) {
    next(error);
  }
};

export const rejectOrder = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    if (!req.user) {
      throw new UnauthorizedError("User not authenticated");
    }

    const { id } = req.params;
    const farmerId = req.user._id as mongoose.Types.ObjectId;

    // Find order and populate product to check ownership
    const order = await Order.findById(id).populate("productId");

    if (!order) {
      throw new NotFoundError("Order");
    }

    // Verify farmer owns the product
    const product = order.productId as any;
    if (
      (product.farmerId as mongoose.Types.ObjectId).toString() !==
      farmerId.toString()
    ) {
      throw new UnauthorizedError(
        "You can only reject orders for your own products",
      );
    }

    // Verify order is in PENDING status
    if (order.status !== "PENDING") {
      throw new ValidationError(
        `Cannot reject order with status ${order.status}`,
      );
    }

    // Update status to REJECTED
    order.status = "REJECTED";
    await order.save();

    // Populate for response
    const populatedOrder = await Order.findById(order._id)
      .populate("productId", "name price priceUnit images")
      .populate("farmerId", "name phone address email")
      .populate("traderId", "name phone address email");

    res.status(200).json({
      success: true,
      message: "Order rejected successfully",
      data: { order: populatedOrder },
    });
  } catch (error) {
    next(error);
  }
};
