import mongoose, { Schema, Document } from 'mongoose';
export interface ICart extends Document {
  userId: string;
  items: { productId: mongoose.Types.ObjectId; name: string; image: string; price: number; quantity: number }[];
  updatedAt: Date;
}
const CartSchema = new Schema<ICart>({
  userId: { type: String, required: true, unique: true },
  items: [{
    productId: { type: Schema.Types.ObjectId, ref: 'Product' },
    name: String, image: String,
    price: Number, quantity: { type: Number, default: 1 }
  }]
}, { timestamps: true });
export default mongoose.models.Cart || mongoose.model<ICart>('Cart', CartSchema);