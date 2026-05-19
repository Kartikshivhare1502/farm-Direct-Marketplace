import mongoose, { Document, Schema } from "mongoose";

export type OrderStatus = "PENDING" | "CONFIRMED" | "REJECTED" | "COMPLETED";

export interface IOrder extends Document {
  productId: mongoose.Types.ObjectId;
  farmerId: mongoose.Types.ObjectId;
  traderId: mongoose.Types.ObjectId;
  quantity: number;
  totalAmount: number;
  status: OrderStatus;
  orderDate: Date;
  createdAt: Date;
  updatedAt: Date;
}

const orderSchema = new Schema<IOrder>(
  {
    productId: {
      type: Schema.Types.ObjectId,
      ref: "Product",
      required: [true, "Product ID is required"],
    },
    farmerId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Farmer ID is required"],
    },
    traderId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Trader ID is required"],
    },
    quantity: {
      type: Number,
      required: [true, "Quantity is required"],
      min: [1, "Quantity must be at least 1"],
    },
    totalAmount: {
      type: Number,
      required: [true, "Total amount is required"],
      min: [0, "Total amount must be positive"],
    },
    status: {
      type: String,
      enum: ["PENDING", "CONFIRMED", "REJECTED", "COMPLETED"],
      default: "PENDING",
    },
    orderDate: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  },
);

// Indexes for faster queries
orderSchema.index({ traderId: 1 });
orderSchema.index({ farmerId: 1 });
orderSchema.index({ productId: 1 });

const Order = mongoose.model<IOrder>("Order", orderSchema);

export default Order;
