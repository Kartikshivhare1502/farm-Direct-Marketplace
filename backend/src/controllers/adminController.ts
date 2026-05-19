import type { Request, Response, NextFunction } from "express";
import Product from "../models/Product.js";
import User from "../models/User.js";
import Order from "../models/Order.js";
import {
  ValidationError,
  NotFoundError,
  ServiceUnavailableError,
} from "../utils/errors.js";

export const getPendingProducts = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const products = await Product.find({ status: "PENDING" })
      .populate("farmerId", "name email phone address")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      data: { products },
    });
  } catch (error) {
    next(error);
  }
};

export const approveProduct = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const product = await Product.findById(req.params.id);

    if (!product) {
      throw new NotFoundError("Product");
    }

    product.status = "APPROVED";
    await product.save();

    res.status(200).json({
      success: true,
      message: "Product approved successfully",
      data: { product },
    });
  } catch (error) {
    next(error);
  }
};

export const getAllUsers = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const users = await User.find().select("-password").sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      data: { users },
    });
  } catch (error) {
    next(error);
  }
};

export const toggleUserStatus = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const user = await User.findById(req.params.id);

    if (!user) {
      throw new NotFoundError("User");
    }

    // Toggle isVerified status
    user.isVerified = !user.isVerified;
    await user.save();

    res.status(200).json({
      success: true,
      message: `User ${user.isVerified ? "enabled" : "disabled"} successfully`,
      data: { user },
    });
  } catch (error) {
    next(error);
  }
};

export const getAllOrders = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const { status, search, page = "1", limit = "20" } = req.query;

    // Build filter query
    const filter: any = {};

    // Filter by status if provided
    if (status && typeof status === "string") {
      const validStatuses = ["PENDING", "CONFIRMED", "COMPLETED"];
      if (!validStatuses.includes(status)) {
        throw new ValidationError("Invalid status filter");
      }
      filter.status = status;
    }

    // Pagination
    const pageNum = parseInt(page as string, 10);
    const limitNum = parseInt(limit as string, 10);
    const skip = (pageNum - 1) * limitNum;

    // Build base query
    let query = Order.find(filter)
      .populate("traderId", "name email phone address")
      .populate("farmerId", "name email phone address")
      .populate("productId", "name description category price priceUnit images")
      .sort({ orderDate: -1 });

    // If search term provided, we need to fetch all and filter in memory
    // because we're searching across populated fields
    if (search && typeof search === "string") {
      const allOrders = await query.exec();
      const searchLower = search.toLowerCase();

      const filteredOrders = allOrders.filter((order) => {
        const trader = order.traderId as any;
        const farmer = order.farmerId as any;
        const product = order.productId as any;

        return (
          trader?.name?.toLowerCase().includes(searchLower) ||
          farmer?.name?.toLowerCase().includes(searchLower) ||
          product?.name?.toLowerCase().includes(searchLower)
        );
      });

      // Apply pagination to filtered results
      const total = filteredOrders.length;
      const paginatedOrders = filteredOrders.slice(skip, skip + limitNum);

      res.status(200).json({
        success: true,
        data: {
          orders: paginatedOrders,
          pagination: {
            total,
            page: pageNum,
            limit: limitNum,
            pages: Math.ceil(total / limitNum),
          },
        },
      });
    } else {
      // No search term, use efficient database pagination
      const total = await Order.countDocuments(filter);
      const orders = await query.skip(skip).limit(limitNum).exec();

      res.status(200).json({
        success: true,
        data: {
          orders,
          pagination: {
            total,
            page: pageNum,
            limit: limitNum,
            pages: Math.ceil(total / limitNum),
          },
        },
      });
    }
  } catch (error) {
    next(error);
  }
};

export const getAnalytics = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    // Count users by role
    const userStats = await User.aggregate([
      {
        $group: {
          _id: "$role",
          count: { $sum: 1 },
        },
      },
    ]);

    // Count products by status
    const productStats = await Product.aggregate([
      {
        $group: {
          _id: "$status",
          count: { $sum: 1 },
        },
      },
    ]);

    // Count orders by status
    const orderStats = await Order.aggregate([
      {
        $group: {
          _id: "$status",
          count: { $sum: 1 },
        },
      },
    ]);

    // Calculate total revenue
    const revenueData = await Order.aggregate([
      {
        $group: {
          _id: null,
          totalRevenue: { $sum: "$totalAmount" },
        },
      },
    ]);

    // Top products by order count
    const topProducts = await Order.aggregate([
      {
        $group: {
          _id: "$productId",
          orderCount: { $sum: 1 },
          totalQuantity: { $sum: "$quantity" },
          totalRevenue: { $sum: "$totalAmount" },
        },
      },
      {
        $sort: { orderCount: -1 },
      },
      {
        $limit: 5,
      },
      {
        $lookup: {
          from: "products",
          localField: "_id",
          foreignField: "_id",
          as: "product",
        },
      },
      {
        $unwind: "$product",
      },
      {
        $project: {
          productName: "$product.name",
          orderCount: 1,
          totalQuantity: 1,
          totalRevenue: 1,
        },
      },
    ]);

    // Regional distribution (by state)
    const regionalStats = await User.aggregate([
      {
        $match: { role: "FARMER" },
      },
      {
        $group: {
          _id: "$address.state",
          count: { $sum: 1 },
        },
      },
      {
        $sort: { count: -1 },
      },
    ]);

    res.status(200).json({
      success: true,
      data: {
        users: userStats,
        products: productStats,
        orders: orderStats,
        totalRevenue: revenueData[0]?.totalRevenue || 0,
        topProducts,
        regionalDistribution: regionalStats,
      },
    });
  } catch (error) {
    next(error);
  }
};
