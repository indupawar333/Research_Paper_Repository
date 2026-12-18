const { Schema, model } = require('mongoose');

const userSchema = new Schema({
  name: { type: String, required: [true, 'Name is required'], trim: true, maxlength: 80 },
  email: { type: String, required: [true, 'Email is required'], unique: true, lowercase: true, trim: true,
    match: [/^\S+@\S+\.\S+$/, 'Enter a valid email'] },
  password: { type: String, required: true, select: false },
  role: { type: String, enum: ['admin', 'researcher', 'student'], default: 'student' },
}, { timestamps: true });

module.exports = model('User', userSchema);
