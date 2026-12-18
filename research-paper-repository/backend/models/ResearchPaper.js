const { Schema, model } = require('mongoose');

const list = (label) => ({
  type: [{ type: String, trim: true }],
  validate: [(v) => v.length > 0, `Add at least one ${label}`],
});

const paperSchema = new Schema({
  title: { type: String, required: [true, 'Title is required'], trim: true, maxlength: 300 },
  abstract: { type: String, required: [true, 'Abstract is required'], trim: true, maxlength: 5000 },
  authors: list('author'),
  publicationYear: { type: Number, required: [true, 'Year is required'], min: 1900, max: new Date().getFullYear() + 1 },
  journal: { type: String, required: [true, 'Journal is required'], trim: true },
  doi: { type: String, trim: true },
  keywords: list('keyword'),
  category: { type: String, required: [true, 'Category is required'], trim: true },
  pdfUrl: { type: String, required: true },
  uploadedBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  status: { type: String, enum: ['pending', 'approved', 'rejected'], default: 'pending' },
}, { timestamps: true });

// Indexes for the common filters and searches
paperSchema.index({ status: 1, category: 1, publicationYear: -1 });
paperSchema.index({ authors: 1 });
paperSchema.index({ keywords: 1 });
paperSchema.index({ title: 1 });
paperSchema.index({ uploadedBy: 1 });
paperSchema.index({ doi: 1 }, { unique: true, sparse: true });

module.exports = model('ResearchPaper', paperSchema, 'researchpapers');
