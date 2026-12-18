const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

const reply = (res, user, status = 200) => res.status(status).json({
  token: jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '7d' }),
  user: { _id: user._id, name: user.name, email: user.email, role: user.role, createdAt: user.createdAt },
});

exports.register = async (req, res) => {
  const { name = '', email = '', password = '', role } = req.body || {};
  if (String(password).length < 8) return res.status(400).json({ message: 'Password needs at least 8 characters' });
  const user = await User.create({
    name: String(name),
    email: String(email),
    password: await bcrypt.hash(String(password), 10),
    role: role === 'researcher' ? 'researcher' : 'student', // nobody can self-register as admin
  });
  reply(res, user, 201);
};

exports.login = async (req, res) => {
  const { email = '', password = '' } = req.body || {};
  const user = await User.findOne({ email: String(email).toLowerCase().trim() }).select('+password');
  if (!user || !(await bcrypt.compare(String(password), user.password))) {
    return res.status(401).json({ message: 'Wrong email or password' });
  }
  reply(res, user);
};

exports.me = (req, res) => res.json(req.user);
