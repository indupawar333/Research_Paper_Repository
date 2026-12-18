const jwt = require('jsonwebtoken');
const User = require('../models/User');

async function readUser(req) {
  const token = (req.headers.authorization || '').replace('Bearer ', '');
  if (!token) return null;
  try {
    const { id } = jwt.verify(token, process.env.JWT_SECRET);
    return await User.findById(id);
  } catch {
    return null;
  }
}

// Guests allowed; attaches req.user when a valid token is sent
exports.optional = async (req, res, next) => {
  req.user = await readUser(req);
  next();
};

exports.protect = async (req, res, next) => {
  req.user = await readUser(req);
  if (!req.user) return res.status(401).json({ message: 'Please log in' });
  next();
};

exports.adminOnly = (req, res, next) =>
  req.user.role === 'admin' ? next() : res.status(403).json({ message: 'Admins only' });
