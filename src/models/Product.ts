import mongoose, { Schema, Document } from 'mongoose';

export interface IProduct extends Document {
  name: string;
  description: string;
  brand: string;
  price: number;
  discountPercent: number;
  images: string[];
  section: 'men' | 'women' | 'kids';
  category: string;
  stock: number;
  ratings: { userId: string; rating: number; review: string }[];
  avgRating: number;
  isFeatured: boolean;
  isNewArrival: boolean;
  tags: string[];
  createdAt: Date;
}

const ProductSchema = new Schema<IProduct>({
  name:            { type: String, required: true },
  description:     { type: String, required: true },
  brand:           { type: String, default: '' },
  price:           { type: Number, required: true },
  discountPercent: { type: Number, default: 0 },
  images:          [{ type: String }],
  section:         { type: String, enum: ['men', 'women', 'kids'], required: true },
  category:        { type: String, required: true },
  stock:           { type: Number, default: 0 },
ratings: [{
    userId:    String,
    userName:  String,
    rating:    Number,
    review:    String,
    createdAt: { type: Date, default: Date.now },
  }],  avgRating:       { type: Number, default: 0 },
  isFeatured:      { type: Boolean, default: false },
  isNewArrival:    { type: Boolean, default: true },
  tags:            [{ type: String }],
}, { timestamps: true });

export default mongoose.models.Product ||
  mongoose.model<IProduct>('Product', ProductSchema);