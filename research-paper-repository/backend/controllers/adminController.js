const User = require('../models/User');
const Paper = require('../models/ResearchPaper');

exports.users = async (req, res) => res.json(await User.find().sort({ createdAt: -1 }));

exports.papers = async (req, res) => {
  const filter = req.query.status ? { status: String(req.query.status) } : {};
  res.json(await Paper.find(filter).populate('uploadedBy', 'name email').sort({ createdAt: -1 }));
};

exports.setStatus = async (req, res) => {
  const status = req.body?.status;
  if (!['approved', 'rejected'].includes(status)) return res.status(400).json({ message: 'Invalid status' });
  const paper = await Paper.findByIdAndUpdate(req.params.id, { status }, { returnDocument: 'after' });
  paper ? res.json(paper) : res.status(404).json({ message: 'Paper not found' });
};

// Aggregation pipelines
exports.stats = async (req, res) => {
  const count = (field) => [{ $group: { _id: field, count: { $sum: 1 } } }, { $sort: { count: -1 } }];
  const [result] = await Paper.aggregate([{ $facet: {
    byStatus: count('$status'),
    byCategory: count('$category'),
    byYear: [{ $group: { _id: '$publicationYear', count: { $sum: 1 } } }, { $sort: { _id: -1 } }],
    topAuthors: [{ $unwind: '$authors' }, ...count('$authors'), { $limit: 5 }],
  } }]);
  res.json({ users: await User.countDocuments(), papers: await Paper.countDocuments(), ...result });
};
