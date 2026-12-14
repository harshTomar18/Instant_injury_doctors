import mongoose from 'mongoose';

const seoSchema = new mongoose.Schema(
  {
    title: { type: String, default: '', trim: true },
    description: { type: String, default: '', trim: true },
    keywords: { type: String, default: '', trim: true },
    canonical: { type: String, default: '', trim: true },
    ogImage: { type: String, default: '', trim: true },
    noIndex: { type: Boolean, default: false },
    schemaJson: { type: String, default: '' },
  },
  { _id: false }
);

const blogSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 220 },
    h1: { type: String, default: '', trim: true, maxlength: 240 },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
    excerpt: { type: String, default: '', trim: true, maxlength: 600 },
    contentHtml: { type: String, default: '' },
    contentBlocks: {
      type: [{ tag: String, text: String }],
      default: [],
    },
    featuredImage: { type: String, default: '', trim: true },
    category: { type: String, default: 'pain-management', trim: true, index: true },
    tags: { type: [String], default: [] },
    authorName: { type: String, default: 'Instant Injury Doctors Editorial', trim: true },
    authorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    status: {
      type: String,
      enum: ['draft', 'published', 'scheduled', 'archived'],
      default: 'draft',
      index: true,
    },
    publishedAt: { type: Date, default: null, index: true },
    scheduledAt: { type: Date, default: null, index: true },
    seo: { type: seoSchema, default: () => ({}) },
  },
  { timestamps: true }
);

blogSchema.index({ title: 'text', excerpt: 'text' });

export const Blog = mongoose.model('Blog', blogSchema);
