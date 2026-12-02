const mongoose = require('mongoose');

const authorSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Please provide author name'],
      trim: true,
      maxlength: [100, 'Author name cannot exceed 100 characters'],
    },
    email: {
      type: String,
      required: [true, 'Please provide author email'],
      unique: true,
      lowercase: true,
      trim: true,
    },
    bio: {
      type: String,
      maxlength: [600, 'Bio cannot exceed 600 characters'],
      default: '',
    },
    avatar: {
      type: String,
      default: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
    },
    role: {
      type: String,
      default: 'Staff Software Contributor',
      maxlength: 100,
    },
    twitter: {
      type: String,
      default: '',
    },
    linkedin: {
      type: String,
      default: '',
    },
    github: {
      type: String,
      default: '',
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('Author', authorSchema);
