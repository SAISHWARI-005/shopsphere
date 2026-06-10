import mongoose, { Schema, Document } from 'mongoose';
export interface IUser extends Document {
  name: string; email: string; password: string;
  avatar: string; phone: string; address: {
    street: string; city: string; state: string; pincode: string; country: string;
  };
  role: 'user' | 'admin'; isBlocked: boolean; createdAt: Date;
}
const UserSchema = new Schema<IUser>({
  name:     { type: String, required: true },
  email:    { type: String, required: true, unique: true },
  password: { type: String, required: true },
  avatar:   { type: String, default: '' },
  phone:    { type: String, default: '' },
  address:  { street: String, city: String, state: String, pincode: String, country: String },
  role:      { type: String, enum: ['user','admin'], default: 'user' },
  isBlocked: { type: Boolean, default: false },
}, { timestamps: true });
export default mongoose.models.User || mongoose.model<IUser>('User', UserSchema);