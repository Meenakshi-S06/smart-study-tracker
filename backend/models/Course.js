const mongoose = require('mongoose');

const courseSchema = new mongoose.Schema({
  userId: {
    type: String,
    required: true,
    index: true
  },
  courseName: {
    type: String,
    required: true,
    trim: true
  },
  platform: {
    type: String,
    required: true,
    trim: true
  },
  instructor: {
    type: String,
    default: ''
  },
  progress: {
    type: Number,
    default: 0,
    min: 0,
    max: 100
  },
  status: {
    type: String,
    enum: ['not-started', 'in-progress', 'completed'],
    default: 'not-started'
  },
  startDate: {
    type: Date,
    default: null
  },
  completionDate: {
    type: Date,
    default: null
  },
  courseUrl: {
    type: String,
    default: ''
  },
  notes: {
    type: String,
    default: ''
  },
  rating: {
    type: Number,
    min: 1,
    max: 5,
    default: null
  }
}, {
  timestamps: true
});

// Index for efficient queries
courseSchema.index({ userId: 1, status: 1 });

module.exports = mongoose.model('Course', courseSchema);