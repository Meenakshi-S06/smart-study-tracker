const express = require('express');
const router = express.Router();
const Course = require('../models/Course');

// CREATE NEW COURSE
router.post('/', async (req, res) => {
  try {
    const { userId, courseName, platform, instructor, progress, status, startDate, completionDate, courseUrl, notes, rating } = req.body;
    
    // Validation
    if (!userId || !courseName || !platform) {
      return res.status(400).json({ message: 'userId, courseName, and platform are required' });
    }
    
    const newCourse = new Course({
      userId,
      courseName,
      platform,
      instructor: instructor || '',
      progress: progress || 0,
      status: status || 'not-started',
      startDate: startDate || null,
      completionDate: completionDate || null,
      courseUrl: courseUrl || '',
      notes: notes || '',
      rating: rating || null
    });
    
    await newCourse.save();
    
    res.status(201).json({ message: 'Course created successfully', course: newCourse });
  } catch (error) {
    console.error('Create course error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// GET ALL COURSES FOR USER
router.get('/:userId', async (req, res) => {
  try {
    const query = { userId: req.params.userId };
    
    // Apply filters
    if (req.query.status) {
      query.status = req.query.status;
    }
    
    if (req.query.platform) {
      query.platform = req.query.platform;
    }
    
    // Get courses sorted by creation date (most recent first)
    const courses = await Course.find(query).sort({ createdAt: -1 });
    
    res.json(courses);
  } catch (error) {
    console.error('Get courses error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// GET COURSE STATISTICS
router.get('/:userId/stats', async (req, res) => {
  try {
    const courses = await Course.find({ userId: req.params.userId });
    
    if (courses.length === 0) {
      return res.json({
        totalCourses: 0,
        completedCourses: 0,
        inProgressCourses: 0,
        notStartedCourses: 0,
        averageProgress: 0
      });
    }
    
    const stats = {
      totalCourses: courses.length,
      completedCourses: courses.filter(c => c.status === 'completed').length,
      inProgressCourses: courses.filter(c => c.status === 'in-progress').length,
      notStartedCourses: courses.filter(c => c.status === 'not-started').length,
      averageProgress: 0
    };
    
    const totalProgress = courses.reduce((sum, course) => sum + (course.progress || 0), 0);
    stats.averageProgress = Math.round(totalProgress / courses.length);
    
    res.json(stats);
  } catch (error) {
    console.error('Get course stats error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// UPDATE COURSE
router.put('/:courseId', async (req, res) => {
  try {
    const { courseName, platform, instructor, progress, status, startDate, completionDate, courseUrl, notes, rating } = req.body;
    
    const course = await Course.findById(req.params.courseId);
    
    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }
    
    // Update fields
    if (courseName !== undefined) course.courseName = courseName;
    if (platform !== undefined) course.platform = platform;
    if (instructor !== undefined) course.instructor = instructor;
    if (progress !== undefined) course.progress = progress;
    if (status !== undefined) course.status = status;
    if (startDate !== undefined) course.startDate = startDate;
    if (completionDate !== undefined) course.completionDate = completionDate;
    if (courseUrl !== undefined) course.courseUrl = courseUrl;
    if (notes !== undefined) course.notes = notes;
    if (rating !== undefined) course.rating = rating;
    
    await course.save();
    
    res.json({ message: 'Course updated successfully', course });
  } catch (error) {
    console.error('Update course error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// UPDATE COURSE PROGRESS
router.patch('/:courseId/progress', async (req, res) => {
  try {
    const { progress } = req.body;
    
    if (progress === undefined || progress < 0 || progress > 100) {
      return res.status(400).json({ message: 'Invalid progress value (must be 0-100)' });
    }
    
    const course = await Course.findById(req.params.courseId);
    
    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }
    
    course.progress = progress;
    
    // Auto-update status based on progress
    if (progress === 0) {
      course.status = 'not-started';
    } else if (progress === 100) {
      course.status = 'completed';
      if (!course.completionDate) {
        course.completionDate = new Date();
      }
    } else {
      course.status = 'in-progress';
      if (!course.startDate) {
        course.startDate = new Date();
      }
    }
    
    await course.save();
    
    res.json({ message: 'Progress updated successfully', course });
  } catch (error) {
    console.error('Update progress error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// DELETE COURSE
router.delete('/:courseId', async (req, res) => {
  try {
    const course = await Course.findByIdAndDelete(req.params.courseId);
    
    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }
    
    res.json({ message: 'Course deleted successfully' });
  } catch (error) {
    console.error('Delete course error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;