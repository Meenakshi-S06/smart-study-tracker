const express = require('express');
const router = express.Router();
const Task = require('../models/Task');

// CREATE NEW TASK
router.post('/', async (req, res) => {
  try {
    const { userId, title, description, category, dueDate, priority, status } = req.body;
    
    // Validation
    if (!userId || !title) {
      return res.status(400).json({ message: 'UserId and title are required' });
    }
    
    const newTask = new Task({
      userId,
      title,
      description: description || '',
      category: category || 'other',
      dueDate: dueDate || null,
      priority: priority || 'medium',
      status: status || 'pending'
    });
    
    await newTask.save();
    
    res.status(201).json({ message: 'Task created successfully', task: newTask });
  } catch (error) {
    console.error('Create task error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// GET ALL TASKS FOR USER
router.get('/:userId', async (req, res) => {
  try {
    const query = { userId: req.params.userId };
    
    // Apply filters
    if (req.query.status) {
      query.status = req.query.status;
    }
    
    if (req.query.category) {
      query.category = req.query.category;
    }
    
    if (req.query.priority) {
      query.priority = req.query.priority;
    }
    
    // Get tasks and sort by due date
    const userTasks = await Task.find(query).sort({ dueDate: 1 });
    
    res.json(userTasks);
  } catch (error) {
    console.error('Get tasks error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// GET TODAY'S TASKS
router.get('/:userId/today', async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    
    const todayTasks = await Task.find({
      userId: req.params.userId,
      dueDate: {
        $gte: today,
        $lt: tomorrow
      }
    });
    
    res.json(todayTasks);
  } catch (error) {
    console.error('Get today tasks error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// UPDATE TASK
router.put('/:taskId', async (req, res) => {
  try {
    const { title, description, category, dueDate, priority, status } = req.body;
    
    const task = await Task.findById(req.params.taskId);
    
    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }
    
    // Update fields
    if (title !== undefined) task.title = title;
    if (description !== undefined) task.description = description;
    if (category !== undefined) task.category = category;
    if (dueDate !== undefined) task.dueDate = dueDate;
    if (priority !== undefined) task.priority = priority;
    if (status !== undefined) task.status = status;
    
    await task.save();
    
    res.json({ message: 'Task updated successfully', task });
  } catch (error) {
    console.error('Update task error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// UPDATE TASK STATUS ONLY
router.patch('/:taskId/status', async (req, res) => {
  try {
    const { status } = req.body;
    
    if (!status || !['pending', 'in-progress', 'completed'].includes(status)) {
      return res.status(400).json({ message: 'Invalid status value' });
    }
    
    const task = await Task.findById(req.params.taskId);
    
    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }
    
    task.status = status;
    await task.save();
    
    res.json({ message: 'Status updated successfully', task });
  } catch (error) {
    console.error('Update status error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// DELETE TASK
router.delete('/:taskId', async (req, res) => {
  try {
    const task = await Task.findByIdAndDelete(req.params.taskId);
    
    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }
    
    res.json({ message: 'Task deleted successfully' });
  } catch (error) {
    console.error('Delete task error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;