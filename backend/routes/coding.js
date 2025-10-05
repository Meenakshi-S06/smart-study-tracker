const express = require('express');
const router = express.Router();
const Coding = require('../models/Coding');

// CREATE NEW CODING ENTRY
router.post('/', async (req, res) => {
  try {
    const { userId, platform, problemTitle, difficulty, date, notes, problemUrl } = req.body;
    
    // Validation
    if (!userId || !platform || !problemTitle || !difficulty || !date) {
      return res.status(400).json({ message: 'Missing required fields: userId, platform, problemTitle, difficulty, and date are required' });
    }
    
    const newEntry = new Coding({
      userId,
      platform,
      problemTitle,
      difficulty,
      date,
      notes: notes || '',
      problemUrl: problemUrl || ''
    });
    
    await newEntry.save();
    
    res.status(201).json({ message: 'Coding entry created successfully', entry: newEntry });
  } catch (error) {
    console.error('Create coding entry error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// GET ALL CODING ENTRIES FOR USER
router.get('/:userId', async (req, res) => {
  try {
    const query = { userId: req.params.userId };
    
    // Apply filters
    if (req.query.platform) {
      query.platform = req.query.platform;
    }
    
    if (req.query.difficulty) {
      query.difficulty = req.query.difficulty;
    }
    
    // Get entries sorted by date (most recent first)
    const entries = await Coding.find(query).sort({ date: -1 });
    
    res.json(entries);
  } catch (error) {
    console.error('Get coding entries error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// GET USER'S CODING STREAK - IMPROVED VERSION
router.get('/:userId/streak', async (req, res) => {
  try {
    const entries = await Coding.find({ userId: req.params.userId }).sort({ date: -1 });
    
    if (entries.length === 0) {
      return res.json({ currentStreak: 0, longestStreak: 0, totalProblems: 0 });
    }
    
    // Helper function to get date only (no time)
    const getDateOnly = (dateInput) => {
      const d = new Date(dateInput);
      return new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
    };
    
    // Get unique dates (YYYY-MM-DD format) and sort descending
    const uniqueDateStrings = [...new Set(entries.map(e => {
      const d = new Date(e.date);
      return d.toISOString().split('T')[0];
    }))].sort().reverse();
    
    if (uniqueDateStrings.length === 0) {
      return res.json({ currentStreak: 0, longestStreak: 0, totalProblems: entries.length });
    }
    
    let currentStreak = 0;
    let longestStreak = 0;
    
    // Get today's date (date only, no time)
    const now = new Date();
    const today = new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()));
    const todayStr = today.toISOString().split('T')[0];
    
    // Get yesterday
    const yesterday = new Date(today);
    yesterday.setUTCDate(yesterday.getUTCDate() - 1);
    const yesterdayStr = yesterday.toISOString().split('T')[0];
    
    // Calculate current streak
    const mostRecentDateStr = uniqueDateStrings[0];
    
    // Streak is active if most recent activity was today or yesterday
    if (mostRecentDateStr === todayStr || mostRecentDateStr === yesterdayStr) {
      currentStreak = 1;
      
      // Count consecutive days going backward
      for (let i = 1; i < uniqueDateStrings.length; i++) {
        const curr = new Date(uniqueDateStrings[i - 1] + 'T00:00:00Z');
        const prev = new Date(uniqueDateStrings[i] + 'T00:00:00Z');
        
        const daysDiff = Math.round((curr - prev) / (1000 * 60 * 60 * 24));
        
        if (daysDiff === 1) {
          currentStreak++;
        } else {
          break;
        }
      }
    }
    
    // Calculate longest streak
    let tempStreak = 1;
    longestStreak = 1;
    
    for (let i = 1; i < uniqueDateStrings.length; i++) {
      const curr = new Date(uniqueDateStrings[i - 1] + 'T00:00:00Z');
      const prev = new Date(uniqueDateStrings[i] + 'T00:00:00Z');
      
      const daysDiff = Math.round((curr - prev) / (1000 * 60 * 60 * 24));
      
      if (daysDiff === 1) {
        tempStreak++;
        longestStreak = Math.max(longestStreak, tempStreak);
      } else {
        tempStreak = 1;
      }
    }
    
    res.json({
      currentStreak,
      longestStreak,
      totalProblems: entries.length
    });
  } catch (error) {
    console.error('Get streak error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// GET STATISTICS
router.get('/:userId/stats', async (req, res) => {
  try {
    const entries = await Coding.find({ userId: req.params.userId });
    
    if (entries.length === 0) {
      return res.json({
        totalProblems: 0,
        platformBreakdown: {},
        difficultyDistribution: { easy: 0, medium: 0, hard: 0 }
      });
    }
    
    const stats = {
      totalProblems: entries.length,
      platformBreakdown: {},
      difficultyDistribution: { easy: 0, medium: 0, hard: 0 }
    };
    
    entries.forEach(entry => {
      // Platform breakdown
      stats.platformBreakdown[entry.platform] = (stats.platformBreakdown[entry.platform] || 0) + 1;
      
      // Difficulty distribution
      stats.difficultyDistribution[entry.difficulty]++;
    });
    
    res.json(stats);
  } catch (error) {
    console.error('Get stats error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// UPDATE CODING ENTRY
router.put('/:entryId', async (req, res) => {
  try {
    const { platform, problemTitle, difficulty, date, notes, problemUrl } = req.body;
    
    const entry = await Coding.findById(req.params.entryId);
    
    if (!entry) {
      return res.status(404).json({ message: 'Coding entry not found' });
    }
    
    // Update fields
    if (platform !== undefined) entry.platform = platform;
    if (problemTitle !== undefined) entry.problemTitle = problemTitle;
    if (difficulty !== undefined) entry.difficulty = difficulty;
    if (date !== undefined) entry.date = date;
    if (notes !== undefined) entry.notes = notes;
    if (problemUrl !== undefined) entry.problemUrl = problemUrl;
    
    await entry.save();
    
    res.json({ message: 'Coding entry updated successfully', entry });
  } catch (error) {
    console.error('Update coding entry error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// DELETE CODING ENTRY
router.delete('/:entryId', async (req, res) => {
  try {
    const entry = await Coding.findByIdAndDelete(req.params.entryId);
    
    if (!entry) {
      return res.status(404).json({ message: 'Coding entry not found' });
    }
    
    res.json({ message: 'Coding entry deleted successfully' });
  } catch (error) {
    console.error('Delete coding entry error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;