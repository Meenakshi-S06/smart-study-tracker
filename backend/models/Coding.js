const mongoose = require('mongoose');

const codingSchema = new mongoose.Schema({
  userId: {
    type: String,
    required: true,
    index: true
  },
  platform: {
    type: String,
    required: true,
    enum: ['leetcode', 'hackerrank', 'codechef', 'codeforces', 'skillrack', 'other']
  },
  problemTitle: {
    type: String,
    required: true,
    trim: true
  },
  difficulty: {
    type: String,
    required: true,
    enum: ['easy', 'medium', 'hard']
  },
  date: {
    type: Date,
    required: true
  },
  notes: {
    type: String,
    default: ''
  },
  problemUrl: {
    type: String,
    default: ''
  }
}, {
  timestamps: true
});

// Index for efficient queries
codingSchema.index({ userId: 1, date: -1 });
codingSchema.index({ userId: 1, platform: 1 });

module.exports = mongoose.model('Coding', codingSchema);