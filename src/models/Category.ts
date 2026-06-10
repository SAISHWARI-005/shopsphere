import mongoose, { Schema, Document } from 'mongoose';
export interface ICategory extends Document {
  name: string; section: 'men' | 'women' | 'kids';
  icon: string; image: string; createdAt: Date;
}
const CategorySchema = new Schema<ICategory>({
  name:    { type: String, required: true },
  section: { type: String, enum: ['men','women','kids'], required: true },
  icon:    { type: String, default: '' },
  image:   { type: String, default: '' },
}, { timestamps: true });
export default mongoose.models.Category || mongoose.model<ICategory>('Category', CategorySchema);