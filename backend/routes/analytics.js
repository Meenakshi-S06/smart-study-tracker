const express = require('express');
const router = express.Router();
const { verifyToken } = require('./auth');
const Task = require('../models/Task');
const Coding = require('../models/Coding');
const Course = require('../models/Course');

// @route   GET /api/analytics/:userId/overview
// @desc    Get overview analytics
// @access  Private
router.get('/:userId/overview', verifyToken, async (req, res) => {
  try {
    const userId = req.params.userId;

    const [tasks, coding, courses] = await Promise.all([
      Task.find({ userId }),
      Coding.find({ userId }),
      Course.find({ userId })
    ]);

    const totalTasksCompleted = tasks.filter(t => t.status === 'completed').length;
    const totalProblemsSolved = coding.length; // All coding entries are problems solved
    const totalStudyTime = 0; // You don't have timeSpent in Coding model
    
    const totalTasks = tasks.length;
    const completedTasks = tasks.filter(t => t.status === 'completed').length;
    const productivityScore = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

    res.json({
      success: true,
      totalTasksCompleted,
      totalProblemsSolved,
      totalStudyTime,
      productivityScore,
      totalCourses: courses.length
    });
  } catch (error) {
    console.error('Analytics overview error:', error);
    res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
});

// @route   GET /api/analytics/:userId/tasks-stats
// @desc    Get tasks statistics
// @access  Private
router.get('/:userId/tasks-stats', verifyToken, async (req, res) => {
  try {
    const userId = req.params.userId;
    const tasks = await Task.find({ userId });

    const stats = {
      totalTasks: tasks.length,
      completedTasks: tasks.filter(t => t.status === 'completed').length,
      inProgressTasks: tasks.filter(t => t.status === 'in-progress').length,
      pendingTasks: tasks.filter(t => t.status === 'pending').length,
      highPriority: tasks.filter(t => t.priority === 'high').length,
      mediumPriority: tasks.filter(t => t.priority === 'medium').length,
      lowPriority: tasks.filter(t => t.priority === 'low').length
    };

    res.json({ success: true, ...stats });
  } catch (error) {
    console.error('Tasks stats error:', error);
    res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
});

// @route   GET /api/analytics/:userId/coding-stats
// @desc    Get coding statistics
// @access  Private
router.get('/:userId/coding-stats', verifyToken, async (req, res) => {
  try {
    const userId = req.params.userId;
    const activities = await Coding.find({ userId });

    const stats = {
      totalProblems: activities.length,
      solvedProblems: activities.length, // All entries are solved problems
      easyProblems: activities.filter(a => a.difficulty === 'easy').length,
      mediumProblems: activities.filter(a => a.difficulty === 'medium').length,
      hardProblems: activities.filter(a => a.difficulty === 'hard').length,
      totalTime: 0 // You don't have timeSpent in your model
    };

    res.json({ success: true, ...stats });
  } catch (error) {
    console.error('Coding stats error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   GET /api/analytics/:userId/weekly-activity
// @desc    Get weekly activity data - FIXED DAY ALIGNMENT
// @access  Private
router.get('/:userId/weekly-activity', verifyToken, async (req, res) => {
  try {
    const userId = req.params.userId;
    
    const today = new Date();
    const sevenDaysAgo = new Date(today);
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 6); // Last 7 days including today

    const [tasks, coding] = await Promise.all([
      Task.find({ userId, createdAt: { $gte: sevenDaysAgo } }),
      Coding.find({ userId, date: { $gte: sevenDaysAgo } })
    ]);

    // Initialize array: [Sun, Mon, Tue, Wed, Thu, Fri, Sat]
    const weeklyActivity = [0, 0, 0, 0, 0, 0, 0];

    // Count tasks by day of week
    tasks.forEach(task => {
      const day = new Date(task.createdAt).getDay();
      weeklyActivity[day]++;
    });

    // Count coding activities by day of week
    coding.forEach(activity => {
      const day = new Date(activity.date).getDay();
      weeklyActivity[day]++;
    });

    res.json({ success: true, weeklyActivity });
  } catch (error) {
    console.error('Weekly activity error:', error);
    res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
});

// @route   GET /api/analytics/:userId/productivity-score
// @desc    Get productivity score
// @access  Private
router.get('/:userId/productivity-score', verifyToken, async (req, res) => {
  try {
    const userId = req.params.userId;
    const tasks = await Task.find({ userId });

    const totalTasks = tasks.length;
    const completedTasks = tasks.filter(t => t.status === 'completed').length;
    const score = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

    res.json({ success: true, score });
  } catch (error) {
    console.error('Productivity score error:', error);
    res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
});

module.exports = router;