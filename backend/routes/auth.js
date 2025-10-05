const express = require('express');
const router = express.Router();
const fs = require('fs');
const path = require('path');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const USERS_FILE = path.join(__dirname, '../data/users.json');
const SECRET_KEY = 'edugrid_secret_key_2025_change_in_production';

// Helper: Read Users
function getUsers() {
  try {
    if (!fs.existsSync(USERS_FILE)) {
      fs.writeFileSync(USERS_FILE, '[]');
    }
    const data = fs.readFileSync(USERS_FILE, 'utf8');
    return JSON.parse(data);
  } catch (error) {
    console.error('Error reading users:', error);
    return [];
  }
}

// Helper: Write Users
function saveUsers(users) {
  try {
    fs.writeFileSync(USERS_FILE, JSON.stringify(users, null, 2));
  } catch (error) {
    console.error('Error saving users:', error);
    throw error;
  }
}

// Middleware: Verify JWT Token
function verifyToken(req, res, next) {
  const token = req.headers.authorization?.split(' ')[1]; // Expects "Bearer TOKEN"
  
  if (!token) {
    return res.status(401).json({ message: 'No token provided' });
  }
  
  try {
    const decoded = jwt.verify(token, SECRET_KEY);
    req.userId = decoded.id;
    req.userEmail = decoded.email;
    next();
  } catch (error) {
    return res.status(401).json({ message: 'Invalid or expired token' });
  }
}

// Helper: Standardize User Response (Includes all fields for consistency)
const getUserPayload = (user) => ({
    id: user.id,
    name: user.name,
    email: user.email,
    theme: user.theme,
    dailyGoal: user.dailyGoal,
    skillrackId: user.skillrackId || '', 
    hackerrankId: user.hackerrankId || '', 
    leetcodeId: user.leetcodeId || '',
    courseLink: user.courseLink || '',
    createdAt: user.createdAt
});

// ---------------------------------
// REGISTER
// ---------------------------------
router.post('/register', async (req, res) => {
  try {
    const { name, email, password } = req.body;
        
    if (!name || !email || !password) return res.status(400).json({ message: 'All fields are required' });
    if (password.length < 6) return res.status(400).json({ message: 'Password must be at least 6 characters' });
        
    const users = getUsers();
    if (users.find(u => u.email === email)) {
      return res.status(400).json({ message: 'User already exists with this email' });
    }
        
    const hashedPassword = await bcrypt.hash(password, 10);
        
    const newUser = {
      id: Date.now().toString(),
      name,
      email,
      password: hashedPassword,
      createdAt: new Date().toISOString(),
      theme: 'light',
      dailyGoal: 5,
      skillrackId: '', 
      hackerrankId: '', 
      leetcodeId: '',
      courseLink: ''
    };
        
    users.push(newUser);
    saveUsers(users);
        
    const token = jwt.sign({ id: newUser.id, email: newUser.email }, SECRET_KEY, { expiresIn: '7d' });
        
    res.status(201).json({
      message: 'User registered successfully',
      token,
      user: getUserPayload(newUser)
    });
  } catch (error) {
    console.error('Register error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// ---------------------------------
// LOGIN
// ---------------------------------
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
        
    if (!email || !password) return res.status(400).json({ message: 'Email and password are required' });
        
    const users = getUsers();
    const user = users.find(u => u.email === email);
        
    if (!user) return res.status(401).json({ message: 'Invalid email or password' });
        
    const isValid = await bcrypt.compare(password, user.password);
        
    if (!isValid) return res.status(401).json({ message: 'Invalid email or password' });
        
    const token = jwt.sign({ id: user.id, email: user.email }, SECRET_KEY, { expiresIn: '7d' });
        
    res.json({
      message: 'Login successful',
      token,
      user: getUserPayload(user)
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// ---------------------------------
// GET USER PROFILE
// ---------------------------------
router.get('/profile/:id', (req, res) => {
  try {
    const users = getUsers();
    const user = users.find(u => u.id === req.params.id);
        
    if (!user) return res.status(404).json({ message: 'User not found' });
        
    res.json(getUserPayload(user));
  } catch (error) {
    console.error('Profile error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// ---------------------------------
// UPDATE USER SETTINGS
// ---------------------------------
router.put('/settings/:id', (req, res) => {
  try {
    const { 
        theme, 
        dailyGoal, 
        name, 
        skillrackId, 
        hackerrankId, 
        leetcodeId, 
        courseLink 
    } = req.body;
    
    const users = getUsers();
    const userIndex = users.findIndex(u => u.id === req.params.id);

    if (userIndex === -1) return res.status(404).json({ message: 'User not found' });

    if (theme !== undefined) users[userIndex].theme = theme;
    if (dailyGoal !== undefined) users[userIndex].dailyGoal = dailyGoal;
    if (name !== undefined) users[userIndex].name = name;
    
    if (skillrackId !== undefined) users[userIndex].skillrackId = skillrackId;
    if (hackerrankId !== undefined) users[userIndex].hackerrankId = hackerrankId;
    if (leetcodeId !== undefined) users[userIndex].leetcodeId = leetcodeId;
    if (courseLink !== undefined) users[userIndex].courseLink = courseLink;

    saveUsers(users);
    const updatedUser = users[userIndex];

    res.json({
      message: 'Settings updated successfully',
      user: getUserPayload(updatedUser)
    });
  } catch (error) {
    console.error('Settings update error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Export router as default
module.exports = router;

// Export helper functions and middleware for use in other route files
module.exports.getUsers = getUsers;
module.exports.saveUsers = saveUsers;
module.exports.verifyToken = verifyToken;