import mongoose, { Schema } from 'mongoose';

const OrderSchema = new Schema({
  userId: { type: String, required: true },
  items: [{ productId: String, name: String, price: Number, size: String, quantity: Number, image: String }],
  amount: { type: Number, required: true },
  address: { firstName: String, lastName: String, email: String, street: String, city: String, state: String, zipcode: String, country: String, phone: String },
  status: { type: String, enum: ['Order Placed','Packing','Shipped','Out for delivery','Delivered'], default: 'Order Placed' },
  paymentMethod: { type: String, default: 'COD' },
  payment: { type: Boolean, default: false },
  date: { type: Date, default: Date.now },
});

export default mongoose.models.Order || mongoose.model('Order', OrderSchema);
