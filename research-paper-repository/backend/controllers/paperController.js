const fs = require('fs/promises');
const path = require('path');
const Paper = require('../models/ResearchPaper');
const Bookmark = require('../models/Bookmark');
const { dir } = require('../middleware/upload');

const regex = (s) => new RegExp(String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
const toList = (s) => String(s || '').split(',').map((x) => x.trim()).filter(Boolean);
const removeFile = (name) => fs.unlink(path.join(dir, path.basename(name))).catch(() => {});

function fields(body = {}) {
  const data = {};
  for (const key of ['title', 'abstract', 'journal', 'category', 'publicationYear']) {
    if (body[key] !== undefined) data[key] = String(body[key]);
  }
  if (body.authors !== undefined) data.authors = toList(body.authors);
  if (body.keywords !== undefined) data.keywords = toList(body.keywords);
  if (body.doi !== undefined) data.doi = String(body.doi).trim() || undefined;
  return data;
}

const isOwner = (p, user) => user && String(p.uploadedBy._id || p.uploadedBy) === String(user._id);
const canSee = (p, user) => p.status === 'approved' || user?.role === 'admin' || isOwner(p, user);

async function findVisible(req, res) {
  const paper = await Paper.findById(req.params.id).populate('uploadedBy', 'name');
  if (paper && canSee(paper, req.user)) return paper;
  res.status(404).json({ message: 'Paper not found' });
  return null;
}

// Search, filter, sort and paginate approved papers
exports.list = async (req, res) => {
  const { q, title, author, keyword, year, category, sort } = req.query;
  const filter = { status: 'approved' };
  if (q) filter.$or = [{ title: regex(q) }, { authors: regex(q) }, { keywords: regex(q) }];
  if (title) filter.title = regex(title);
  if (author) filter.authors = regex(author);
  if (keyword) filter.keywords = regex(keyword);
  if (year) filter.publicationYear = Number(year) || 0;
  if (category) filter.category = String(category);
  const sorts = { newest: { createdAt: -1 }, year: { publicationYear: -1 }, title: { title: 1 } };
  const page = Math.max(1, Math.floor(Number(req.query.page)) || 1);
  const [papers, total] = await Promise.all([
    Paper.find(filter).sort(sorts[sort] || sorts.newest).skip((page - 1) * 9).limit(9),
    Paper.countDocuments(filter),
  ]);
  res.json({ papers, total, page, pages: Math.ceil(total / 9) || 1 });
};

exports.mine = async (req, res) =>
  res.json(await Paper.find({ uploadedBy: req.user._id }).sort({ createdAt: -1 }));

exports.getOne = async (req, res) => {
  const paper = await findVisible(req, res);
  if (!paper) return;
  const bookmarked = req.user ? !!(await Bookmark.exists({ userId: req.user._id, paperId: paper._id })) : false;
  res.json({ ...paper.toObject(), bookmarked });
};

exports.download = async (req, res) => {
  const paper = await findVisible(req, res);
  if (!paper) return;
  const name = `${paper.title.replace(/[^a-z0-9]+/gi, '_').slice(0, 60)}.pdf`;
  res.download(path.join(dir, path.basename(paper.pdfUrl)), name, (err) => {
    if (err && !res.headersSent) res.status(404).json({ message: 'PDF file is missing on the server' });
  });
};

async function checkPdf(file) {
  const handle = await fs.open(file.path);
  const { buffer } = await handle.read(Buffer.alloc(4), 0, 4, 0);
  await handle.close();
  if (buffer.toString() !== '%PDF') throw Object.assign(new Error('That file is not a valid PDF'), { status: 400 });
}

exports.create = async (req, res) => {
  if (!req.file) return res.status(400).json({ message: 'Attach a PDF file' });
  await checkPdf(req.file);
  const paper = await Paper.create({
    ...fields(req.body), pdfUrl: req.file.filename, uploadedBy: req.user._id,
    status: req.user.role === 'admin' ? 'approved' : 'pending',
  });
  res.status(201).json(paper);
};

async function findOwned(req, res) {
  const paper = await Paper.findById(req.params.id);
  if (paper && (req.user.role === 'admin' || isOwner(paper, req.user))) return paper;
  if (req.file) await removeFile(req.file.filename);
  res.status(paper ? 403 : 404).json({ message: paper ? 'You can only change your own papers' : 'Paper not found' });
  return null;
}

exports.update = async (req, res) => {
  const paper = await findOwned(req, res);
  if (!paper) return;
  const oldFile = paper.pdfUrl;
  paper.set(fields(req.body));
  if (req.file) {
    await checkPdf(req.file);
    paper.pdfUrl = req.file.filename;
  }
  if (req.user.role !== 'admin') paper.status = 'pending'; // edits are reviewed again
  await paper.save();
  if (req.file) await removeFile(oldFile);
  res.json(paper);
};

exports.remove = async (req, res) => {
  const paper = await findOwned(req, res);
  if (!paper) return;
  await Promise.all([paper.deleteOne(), Bookmark.deleteMany({ paperId: paper._id }), removeFile(paper.pdfUrl)]);
  res.json({ message: 'Paper deleted' });
};
