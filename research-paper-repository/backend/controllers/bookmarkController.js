const Bookmark = require('../models/Bookmark');
const Paper = require('../models/ResearchPaper');

exports.list = async (req, res) => {
  const rows = await Bookmark.find({ userId: req.user._id }).sort({ createdAt: -1 })
    .populate({ path: 'paperId', match: { status: 'approved' } });
  res.json(rows.map((r) => r.paperId).filter(Boolean));
};

exports.add = async (req, res) => {
  const paper = await Paper.exists({ _id: req.params.paperId, status: 'approved' });
  if (!paper) return res.status(404).json({ message: 'Only approved papers can be bookmarked' });
  const key = { userId: req.user._id, paperId: req.params.paperId };
  await Bookmark.updateOne(key, { $setOnInsert: key }, { upsert: true });
  res.status(201).json({ bookmarked: true });
};

exports.remove = async (req, res) => {
  await Bookmark.deleteOne({ userId: req.user._id, paperId: req.params.paperId });
  res.json({ bookmarked: false });
};
