import mongoose, { Schema } from 'mongoose';

const ProductSchema = new Schema({
  name: { type: String, required: true },
  description: { type: String, required: true },
  price: { type: Number, required: true },
  category: { type: String, enum: ['Men','Women','Kids'], required: true },
  subCategory: { type: String, enum: ['Topwear','Bottomwear','Winterwear'], required: true },
  sizes: [String],
  images: [String],
  bestseller: { type: Boolean, default: false },
  latestArrival: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now },
});

export default mongoose.models.Product || mongoose.model('Product', ProductSchema);
