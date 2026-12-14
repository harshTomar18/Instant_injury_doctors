import mongoose from 'mongoose';

const doctorInquirySchema = new mongoose.Schema(
  {
    fullName: { type: String, required: true, trim: true, maxlength: 160 },
    email: { type: String, required: true, lowercase: true, trim: true, index: true },
    phone: { type: String, required: true, trim: true, maxlength: 40 },
    specialty: { type: String, required: true, trim: true, maxlength: 120 },
    licenseNumber: { type: String, default: '', trim: true, maxlength: 80 },
    npiNumber: { type: String, default: '', trim: true, maxlength: 40 },
    practiceName: { type: String, default: '', trim: true, maxlength: 160 },
    locations: { type: [String], default: [] },
    message: { type: String, default: '', trim: true, maxlength: 2000 },
    status: {
      type: String,
      enum: ['pending', 'reviewed', 'approved', 'rejected'],
      default: 'pending',
      index: true,
    },
    adminNotes: { type: String, default: '', trim: true, maxlength: 3000 },
    isArchived: { type: Boolean, default: false, index: true },
  },
  { timestamps: true }
);

export const DoctorInquiry = mongoose.model('DoctorInquiry', doctorInquirySchema);
