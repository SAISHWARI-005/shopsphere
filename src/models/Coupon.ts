import mongoose, { Schema, Document } from 'mongoose';
export interface ICoupon extends Document {
  code: string; discountPercent: number; maxUses: number; usedCount: number; isActive: boolean;
}
const CouponSchema = new Schema<ICoupon>({
  code:            { type: String, required: true, unique: true, uppercase: true },
  discountPercent: { type: Number, required: true },
  maxUses:         { type: Number, default: 100 },
  usedCount:       { type: Number, default: 0 },
  isActive:        { type: Boolean, default: true },
}, { timestamps: true });
export default mongoose.models.Coupon || mongoose.model<ICoupon>('Coupon', CouponSchema);