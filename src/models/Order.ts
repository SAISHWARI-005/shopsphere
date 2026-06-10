import mongoose, { Schema, Document } from 'mongoose';
export interface IOrder extends Document {
  userId: mongoose.Types.ObjectId;
  items: { productId: string; name: string; image: string; price: number; quantity: number }[];
  shippingAddress: { name: string; phone: string; street: string; city: string; state: string; pincode: string };
  paymentMethod: string; couponCode: string; discount: number;
  subtotal: number; shipping: number; total: number;
  status: 'placed' | 'confirmed' | 'shipped' | 'delivered' | 'cancelled';
  createdAt: Date;
}
const OrderSchema = new Schema<IOrder>({
  userId:          { type: Schema.Types.ObjectId, ref: 'User', required: true },
  items:           [{ productId: String, name: String, image: String, price: Number, quantity: Number }],
  shippingAddress: { name: String, phone: String, street: String, city: String, state: String, pincode: String },
  paymentMethod:   { type: String, default: 'COD' },
  couponCode:      { type: String, default: '' },
  discount:        { type: Number, default: 0 },
  subtotal:        { type: Number, required: true },
  shipping:        { type: Number, default: 0 },
  total:           { type: Number, required: true },
  status:          { type: String, enum: ['placed','confirmed','shipped','delivered','cancelled'], default: 'placed' },
}, { timestamps: true });
export default mongoose.models.Order || mongoose.model<IOrder>('Order', OrderSchema);