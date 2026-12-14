import mongoose from 'mongoose';

const redirectSchema = new mongoose.Schema(
  {
    sourceUrl: { type: String, required: true, unique: true, trim: true, index: true },
    destinationUrl: { type: String, required: true, trim: true },
    type: { type: Number, enum: [301, 302], default: 301 },
    isActive: { type: Boolean, default: true, index: true },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  },
  { timestamps: true }
);

export const RedirectRule = mongoose.model('RedirectRule', redirectSchema);
