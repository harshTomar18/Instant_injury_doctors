import mongoose from 'mongoose';

const historyEntrySchema = new mongoose.Schema(
  {
    status: { type: String, required: true },
    note: { type: String, default: '' },
    changedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    changedAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

const appointmentSchema = new mongoose.Schema(
  {
    role: { type: String, enum: ['Patient', 'Attorney / Case Manager'], default: 'Patient' },
    patientName: { type: String, required: true, trim: true, maxlength: 160, index: true },
    phone: { type: String, required: true, trim: true, maxlength: 40 },
    email: { type: String, required: true, lowercase: true, trim: true, index: true },
    zipCode: { type: String, default: '', trim: true, maxlength: 16 },
    accidentDate: { type: String, default: '', trim: true },
    caseType: {
      type: String,
      enum: ['Workplace', 'Auto Accident', 'Other', 'General Inquiry'],
      default: 'Auto Accident',
      index: true,
    },
    providerId: { type: mongoose.Schema.Types.ObjectId, ref: 'Provider', default: null, index: true },
    providerName: { type: String, default: '', trim: true },
    message: { type: String, default: '', trim: true, maxlength: 2000 },
    sourcePage: { type: String, default: '/', trim: true },
    status: {
      type: String,
      enum: ['pending', 'confirmed', 'completed', 'cancelled'],
      default: 'pending',
      index: true,
    },
    internalNotes: { type: String, default: '', trim: true, maxlength: 3000 },
    history: { type: [historyEntrySchema], default: [] },
  },
  { timestamps: true }
);

appointmentSchema.index({ createdAt: -1, status: 1 });

export const Appointment = mongoose.model('Appointment', appointmentSchema);
