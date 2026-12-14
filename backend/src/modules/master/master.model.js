import mongoose from 'mongoose';

const masterRecordSchema = new mongoose.Schema(
  {
    type: {
      type: String,
      enum: ['specialty', 'location', 'city', 'insurance', 'case_type'],
      required: true,
      index: true,
    },
    name: { type: String, required: true, trim: true, maxlength: 140 },
    slug: { type: String, required: true, lowercase: true, trim: true },
    description: { type: String, default: '', trim: true, maxlength: 500 },
    displayOrder: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true, index: true },
  },
  { timestamps: true }
);

masterRecordSchema.index({ type: 1, slug: 1 }, { unique: true });

export const MasterRecord = mongoose.model('MasterRecord', masterRecordSchema);
