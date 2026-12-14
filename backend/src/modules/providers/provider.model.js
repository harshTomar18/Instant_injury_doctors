import mongoose from 'mongoose';

const providerSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 160, index: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
    specialty: { type: String, required: true, trim: true, index: true },
    borough: { type: String, default: '', trim: true, index: true },
    city: { type: String, default: '', trim: true },
    state: { type: String, default: 'NY', trim: true },
    rating: { type: Number, default: 4.8, min: 0, max: 5 },
    reviews: { type: Number, default: 0, min: 0 },
    badges: { type: [String], default: [] },
    image: { type: String, default: '/assets/providers/dummyimg.jpg', trim: true },
    bio: { type: String, default: '', trim: true },
    phone: { type: String, default: '', trim: true },
    address: { type: String, default: '', trim: true },
    featured: { type: Boolean, default: false, index: true },
    verified: { type: Boolean, default: true, index: true },
    isActive: { type: Boolean, default: true, index: true },
  },
  { timestamps: true }
);

providerSchema.index({ name: 'text', specialty: 'text', borough: 'text' });

export const Provider = mongoose.model('Provider', providerSchema);
