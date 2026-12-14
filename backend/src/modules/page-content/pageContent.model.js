import mongoose from 'mongoose';

const pageContentSchema = new mongoose.Schema(
  {
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
    title: { type: String, required: true, trim: true },
    version: { type: Number, default: 1 },
    sections: { type: mongoose.Schema.Types.Mixed, default: {} },
    seo: {
      title: { type: String, default: '' },
      description: { type: String, default: '' },
      keywords: { type: String, default: '' },
      canonical: { type: String, default: '' },
      ogImage: { type: String, default: '' },
      noIndex: { type: Boolean, default: false },
      schemaJson: { type: String, default: '' },
    },
    isPublished: { type: Boolean, default: true, index: true },
  },
  { timestamps: true }
);

export const PageContent = mongoose.model('PageContent', pageContentSchema);
