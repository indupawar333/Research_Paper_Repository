const { Schema, model } = require('mongoose');

const bookmarkSchema = new Schema({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  paperId: { type: Schema.Types.ObjectId, ref: 'ResearchPaper', required: true },
}, { timestamps: true });

bookmarkSchema.index({ userId: 1, paperId: 1 }, { unique: true });

module.exports = model('Bookmark', bookmarkSchema);
