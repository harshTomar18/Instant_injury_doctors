import mongoose from 'mongoose';

const faqSchema = new mongoose.Schema(
  {
    question: { type: String, required: true, trim: true, maxlength: 400 },
    answer: { type: String, required: true, trim: true, maxlength: 3000 },
    category: { type: String, default: 'General', trim: true, index: true },
    location: { type: String, default: 'All', trim: true, index: true },
    displayOrder: { type: Number, default: 0, index: true },
    isActive: { type: Boolean, default: true, index: true },
    schemaEligible: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export const Faq = mongoose.model('Faq', faqSchema);
