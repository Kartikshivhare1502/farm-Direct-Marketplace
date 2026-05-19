import mongoose, { Document, Schema } from 'mongoose';

export type ProductStatus = 'PENDING' | 'APPROVED';
export type PriceUnit = 'per kg' | 'per quintal' | 'per nos';

export interface IProduct extends Document {
  farmerId: mongoose.Types.ObjectId;
  name: string;
  description: string;
  category: string;
  images: string[];
  price: number;
  priceUnit: PriceUnit;
  quantity: number;
  status: ProductStatus;
  createdAt: Date;
  updatedAt: Date;
}

const productSchema = new Schema<IProduct>(
  {
    farmerId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Farmer ID is required'],
    },
    name: {
      type: String,
      required: [true, 'Product name is required'],
      trim: true,
    },
    description: {
      type: String,
      required: [true, 'Product description is required'],
      trim: true,
    },
    category: {
      type: String,
      required: [true, 'Product category is required'],
      trim: true,
    },
    images: {
      type: [String],
      default: [],
    },
    price: {
      type: Number,
      required: [true, 'Price is required'],
      min: [0, 'Price must be positive'],
    },
    priceUnit: {
      type: String,
      enum: ['per kg', 'per quintal', 'per nos'],
      required: [true, 'Price unit is required'],
    },
    quantity: {
      type: Number,
      required: [true, 'Quantity is required'],
      min: [0, 'Quantity must be positive'],
    },
    status: {
      type: String,
      enum: ['PENDING', 'APPROVED'],
      default: 'PENDING',
    },
  },
  {
    timestamps: true,
  }
);

// Indexes for faster queries
productSchema.index({ status: 1 });
productSchema.index({ farmerId: 1 });
productSchema.index({ category: 1 });

const Product = mongoose.model<IProduct>('Product', productSchema);

export default Product;
